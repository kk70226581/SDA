# Focus Timer

A MERN-style focus timer project built to demonstrate the **State Pattern** in a practical student productivity app.

## Overview

The application helps students move through structured study cycles using three timer states:

- `Work` - focused study session
- `Short Break` - quick recovery period
- `Long Break` - longer reset after multiple work sessions

The project combines:

- a React frontend,
- an Express backend,
- MongoDB-ready models,
- timer state management through the State Pattern,
- responsive UI improvements and sound-assisted countdown feedback.

## State Pattern

The timer changes behavior based on its current state. Instead of writing one large timer class with many conditionals, each state is represented by its own class.

```text
TimerContext
├── WorkState
├── ShortBreakState
└── LongBreakState
```

This makes the timer easier to maintain, test, and extend.

## Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB
- JWT
- Bcrypt

### Frontend

- React 18
- React Router
- Axios
- CSS

## Project Structure

```text
SDA/
├── backend/
│   ├── src/
│   │   ├── states/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── docs/
│   ├── INDEX.md
│   └── PROJECT_REPORT.md
└── README.md
```

## Getting Started

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Server default: `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm start
```

App default: `http://localhost:3000`

## Core Features

- Work, short break, and long break cycles
- Start, pause, resume, and reset controls
- Automatic state transitions
- State Pattern implementation in backend timer logic
- Responsive timer dashboard
- Preset study modes
- Task input and session goal tracking
- Countdown sound in the last 5 seconds
- Session log and distraction tracking

## API Areas

- Timer endpoints
- Session endpoints
- Authentication endpoints

See the full guides in:

- [SETUP.md](./SETUP.md)
- [DESIGN_PATTERN.md](./DESIGN_PATTERN.md)
- [docs/PROJECT_REPORT.md](./docs/PROJECT_REPORT.md)

## Documentation

- [SETUP.md](./SETUP.md) - installation and setup
- [DESIGN_PATTERN.md](./DESIGN_PATTERN.md) - State Pattern explanation
- [docs/INDEX.md](./docs/INDEX.md) - documentation index
- [docs/PROJECT_REPORT.md](./docs/PROJECT_REPORT.md) - detailed report

## Notes

This project was created for a Software Design and Architecture course and focuses on showing how design patterns can be applied in a real application, not just a small isolated example.
