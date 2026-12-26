# KrikBuzz Live

KrikBuzz Live is a real-time cricket score tracking and fan engagement web application. It provides live score updates, ball-by-ball tracking, and fan interaction features.

## Features

- Live cricket score display
- Run and wicket tracking
- Real-time score synchronization using Socket.IO
- Fan chat with basic message moderation
- Recent ball tracking
- Saved ball history and replay for reconnecting users
- Basic next-over prediction placeholder
- Fan registration and login APIs
- Responsive user interface

## Tech Stack

- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express.js
- **Real-time communication:** Socket.IO
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **API:** REST API

## Live Demo

- **Frontend:** https://krikbuzz-live-ochre.vercel.app
- **Backend:** https://krikbuzz-backend-jte1.onrender.com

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

MongoDB stores ball-by-ball delivery history. The application uses this saved history to replay deliveries when fans reconnect. Some live match state is maintained separately by the backend.

## Feature Status

- Live score tracking: Implemented
- Run and wicket updates: Implemented
- Real-time score synchronization: Implemented
- Fan chat: Implemented
- Basic chat moderation: Implemented
- Ball history and reconnect replay: Implemented and tested
- Fan registration and login APIs: Basic API functionality tested
- Admin authorization: Not fully verified
- Next-over prediction: Placeholder
- AI commentary and Ask Match: Not fully implemented

## Authentication

Fan registration and login APIs are available on the backend. A frontend login and registration interface is not currently included.

## AI Usage Log

AI assistance was used during development for:
- Understanding and debugging code
- Improving frontend and backend integration
- Reviewing project documentation
## Feature Status

- Live score tracking: Implemented
- Run and wicket updates: Implemented
- Real-time score synchronization: Implemented
- Fan chat: Implemented
- Basic chat moderation: Implemented
- Ball history and reconnect replay: Implemented and tested
- Fan registration and login APIs: Basic API functionality tested
- Admin authorization: Not fully verified
- Next-over prediction: Placeholder
- AI commentary and Ask Match: Not fully implemented

## Test Logins

- Fan registration and login APIs were tested using a temporary test account.
- No frontend login interface is currently available.
- No permanent demo credentials are provided.

## AI Usage Log

AI assistance was used during development for:
- Understanding and debugging code
- Improving frontend and backend integration
- Reviewing project documentation