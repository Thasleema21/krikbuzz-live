# KrikBuzz Live – System Architecture

## Overview

KrikBuzz Live uses a React frontend and a Node.js/Express backend. Socket.IO enables real-time communication between the server and connected fans. MongoDB stores ball-by-ball delivery history.

## Architecture Flow

```text
Fan / Admin
    |
    v
React Frontend (Vite)
    |
    | REST API
    v
Node.js + Express Backend
    |
    +---- MongoDB
    |      Ball History
    |
    +---- Socket.IO
           Real-time Score Updates
           Fan Chat
           Ball Replay on Reconnection
```

## Main Components

### 1. Frontend
- Built with React and Vite.
- Displays match scores and recent deliveries.
- Connects to the backend for live updates and fan chat.

### 2. Backend
- Built using Node.js and Express.
- Provides REST API endpoints.
- Handles fan registration and login APIs.
- Manages match updates and Socket.IO events.

### 3. Database
- MongoDB stores ball-by-ball delivery records.
- Saved deliveries can be retrieved for reconnecting users.

### 4. Real-time Communication
- Socket.IO supports live score synchronization and fan chat.
- The server sends saved ball history to users when they reconnect.

## Important API and Event Areas

- `/api/register` – Fan registration.
- `/api/login` – Fan login.
- `/api/balls` – Retrieves saved ball history.
- `/api/score/update` – Handles score updates.
- `ballReplay` – Sends saved deliveries to reconnecting clients.

## Current Limitations

- The frontend login and registration interface is not implemented.
- Admin authorization is not fully verified.
- Next-over prediction is currently a placeholder.
- AI commentary and Ask Match are not fully implemented.
- Some features require additional testing and improvement.