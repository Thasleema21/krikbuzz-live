# KrikBuzz Live

KrikBuzz Live is a real-time cricket score tracking and fan engagement web application. It allows users to follow match scores, interact through live chat, and view AI-powered match insights.

## Features
- Live cricket score updates
- Run and wicket tracking
- Real-time score synchronization using Socket.IO
- Fan chat with message moderation
- AI match insights and commentary
- Next over prediction
- Recent ball tracking
- Responsive user interface

## Tech Stack
- Frontend: React, Vite, CSS
- Backend: Node.js, Express.js
- Real-time communication: Socket.IO
- API: REST API

## Live Demo
Frontend: https://krikbuzz-live-ochre.vercel.app

Backend: https://krikbuzz-backend-jte1.onrender.com

## Run Locally

Install dependencies:

```bash
npm install
```

Start the backend:

```bash
npm start
```

Start the frontend in another terminal:

```bash
npm run dev
```

## Project Structure
- `src/` – React frontend components and styles
- `server.js` – Express and Socket.IO backend
- `package.json` – Project dependencies and scripts

## Data Storage
Match score data is currently maintained in backend memory and is not stored in a database.
