# KrikBuzz Live – System Architecture

## 1. Overview
KrikBuzz Live uses a client-server architecture. The React frontend communicates with the Node.js backend through REST APIs and Socket.IO.

## 2. Architecture Components

### Frontend
- Built using React and Vite.
- Displays live cricket scores, match information, fan chat, and AI insights.
- Sends score update requests to the backend.
- Connects to the backend using Socket.IO for real-time events.

### Backend
- Built using Node.js and Express.js.
- Handles score retrieval and score updates.
- Uses Socket.IO for real-time communication.
- Validates incoming score update requests.
- Moderates chat messages.

## 3. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/score` | Retrieve current match score |
| POST | `/api/score/update` | Update runs and wickets |

## 4. Real-Time Events

- `scoreUpdate` – Broadcasts updated match scores.
- `chatMessage` – Sends chat messages to connected users.
- `chatBlocked` – Notifies users when a message is blocked.

## 5. Data Flow

1. User interacts with the React frontend.
2. Frontend sends an API request to Express.
3. Backend validates and updates match score data.
4. Backend returns the updated score.
5. Socket.IO broadcasts score updates to connected clients.
6. Frontend updates the displayed score.

## 6. Deployment

- Frontend: Vercel
- Backend: Render

## 7. Data Storage
The current implementation stores match score data in backend memory. It does not currently use a persistent database, so data may reset when the backend restarts.
## 8. System Architecture Diagram

## System Architecture Diagram

User → React Frontend → Express Backend → In-Memory Score

React Frontend ↔ Socket.IO ↔ Backend

## Data Model

- team1: First team
- team2: Second team
- score: Current score
- runs: Runs added
- wickets: Wicket count
- overs: Current overs
- status: Match status

## Architecture Trade-offs

- In-memory storage is simple but data resets when the server restarts.
- Socket.IO supports real-time updates.
- REST API handles score updates.
- A database can be added in the future.