
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Ball from './models/Ball.js';

dotenv.config();

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log('MongoDB connected');

        const PORT = process.env.PORT || 5000;

        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
}

const app = express();
const httpServer = createServer(app);

app.use(cors());
app.use(express.json());
const blockedWords = ['badword1', 'badword2', 'testblock'];

function isMessageAllowed(text) {
    const lowerText = text.toLowerCase();

    return !blockedWords.some(word => lowerText.includes(word));
}
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

app.get('/', (req, res) => {
    res.send('Krikbuzz Live Backend is running!');
});

let matchScore = {
    team1: 'India',
    team2: 'Australia',
    runs: 245,
    wickets: 4,
    overs: '38.2',
    status: 'Live Demo'
};
const MATCH_ID = 'india-australia-demo';
app.post('/api/balls', async (req, res) => {
    try {
        const { runs, extras = 0, isLegal = true, wicket = false } = req.body;

        if (
            !Number.isInteger(runs) || runs < 0 ||
            !Number.isInteger(extras) || extras < 0 ||
            typeof isLegal !== 'boolean' ||
            typeof wicket !== 'boolean'
        ) {
            return res.status(400).json({ error: 'Invalid ball data' });
        }

        const previousBalls = await Ball.find({ matchId: MATCH_ID })
            .sort({ sequence: -1 })
            .limit(1);

        const sequence = previousBalls.length
            ? previousBalls[0].sequence + 1
            : 1;

        const legalBalls = await Ball.countDocuments({
            matchId: MATCH_ID,
            isLegal: true
        });

        const ball = await Ball.create({
            matchId: MATCH_ID,
            sequence,
            overNumber: Math.floor(legalBalls / 6) + 1,
            ballNumber: (legalBalls % 6) + 1,
            runs,
            extras,
            isLegal,
            wicket
        });

        res.status(201).json({ success: true, ball });
    } catch (error) {
        console.error('Ball save error:', error);
        res.status(500).json({ error: 'Could not save ball' });
    }
});
app.get('/api/balls', async (req, res) => {
    try {
        const balls = await Ball.find({ matchId: MATCH_ID })
            .sort({ sequence: 1 });

        res.json({
            success: true,
            balls
        });
    } catch (error) {
        console.error('Ball fetch error:', error);
        res.status(500).json({ error: 'Could not fetch balls' });
    }
});
app.get('/api/score', async (req, res) => {
    try {
        const balls = await Ball.find({ matchId: MATCH_ID });

        const totalRuns = balls.reduce(
            (total, ball) => total + ball.runs + ball.extras, 0
        );

        const totalWickets = balls.filter(
            ball => ball.wicket
        ).length;

        const legalBalls = balls.filter(
            ball => ball.isLegal
        ).length;

        const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

        const runRate = legalBalls === 0
            ? 0
            : Number((totalRuns * 6 / legalBalls).toFixed(2));

        res.json({
            team1: matchScore.team1,
            team2: matchScore.team2,
            score: `${totalRuns}/${totalWickets}`,
            overs,
            runRate,
            status: matchScore.status
        });

    } catch (error) {
        console.error('Score calculation error:', error);
        res.status(500).json({ error: 'Could not calculate score' });
    }
});
app.post('/api/score/update', (req, res) => {
    const { runs, wickets } = req.body;

    if (
        !Number.isInteger(runs) ||
        !Number.isInteger(wickets) ||
        runs < 0 ||
        wickets < 0 ||
        wickets > 10
    ) {
        return res.status(400).json({ error: 'Invalid score' });
    }

    matchScore.runs = runs;
    matchScore.wickets = wickets;
    io.emit('scoreUpdate', {
        runs: matchScore.runs,
        wickets: matchScore.wickets,
        score: `${matchScore.runs}/${matchScore.wickets}`
    });

    res.json({
        success: true,
        score: `${matchScore.runs}/${matchScore.wickets}`
    });
});
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('chatMessage', (message) => {
        if (
            !message ||
            typeof message.username !== 'string' ||
            typeof message.text !== 'string' ||
            !message.text.trim()
        ) {
            return;
        }
        console.log('Received message:', message.text);
        console.log('Allowed:', isMessageAllowed(message.text));
        if (!isMessageAllowed(message.text)) {
            socket.emit('chatBlocked', 'Your message was blocked by moderation.');
            return;
        }
        io.emit('chatMessage', {
            username: message.username,
            text: message.text.trim()
        });
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});

startServer();
