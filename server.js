
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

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

app.get('/api/score', (req, res) => {
    res.json({
        team1: matchScore.team1,
        team2: matchScore.team2,
        score: `${matchScore.runs}/${matchScore.wickets}`,
        overs: matchScore.overs,
        status: matchScore.status
    });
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

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
