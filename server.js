
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Ball from './models/Ball.js';
import User from './models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied' });
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
function adminMiddleware(req, res, next) {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({
            error: 'Admin access required'
        });
    }

    next();
}
async function createAdminUser() {
    const username = process.env.ADMIN_USERNAME;
    console.log('Admin username length:', username.length);
    const password = process.env.ADMIN_PASSWORD;

    if (!username || !password) {
        console.log('Admin credentials not configured');
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.findOneAndUpdate(
        { username },
        {
            $set: {
                password: hashedPassword,
                role: 'admin'
            },
            $setOnInsert: {
                username
            }
        },
        { upsert: true, new: true }
    );

    console.log('Admin account ready');
}



async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log('MongoDB connected');
        await createAdminUser();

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
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password || password.length < 8) {
            return res.status(400).json({
                error: 'Username and password (minimum 8 characters) required'
            });
        }

        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(409).json({ error: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            username,
            password: hashedPassword,
            role: 'fan'
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful'
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('Username matches admin config:', username === process.env.ADMIN_USERNAME);
        const user = await User.findOne({ username });
        console.log('Login username found:', !!user);
        console.log('Login role:', user?.role);
        console.log('Password hash exists:', !!user?.password);

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                error: 'Invalid username or password'
            });
        }

        const token = jwt.sign(
            { userId: user._id, username: user.username, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            success: true,
            token,
            username: user.username,
            role: user.role
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

app.get('/api/profile', authMiddleware, (req, res) => {
    res.json({
        success: true,
        user: req.user
    });
});
app.get('/api/admin', authMiddleware, adminMiddleware, (req, res) => {
    res.json({
        success: true,
        message: 'Welcome, Admin!',
        user: req.user.username
    });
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
io.on('connection', async (socket) => {
    console.log('A user connected:', socket.id);
    // Replay saved deliveries to a newly connected fan
    try {
        const balls = await Ball.find({ matchId: MATCH_ID })
            .sort({ sequence: 1 });

        socket.emit('ballReplay', { balls });
    } catch (error) {
        console.error('Ball replay error:', error);
    }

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
