# Focus Timer Project Report

## 1. Project Title

**Focus Timer: A Study Session Management System Using the State Pattern**

## 2. Problem Statement

Students often struggle to maintain concentration for long study periods. In many cases, they either study continuously until they are mentally exhausted or take breaks at inconsistent times, which reduces productivity. A simple stopwatch is not enough because study sessions usually follow different modes such as focused work, short break, and long break. Each of these modes has different durations, different rules, and different transitions.

The core software problem in this project is not just counting time. The real challenge is managing changing timer behavior in a clean and maintainable way. If all timer rules were placed inside one large class using many `if-else` or `switch` statements, the system would quickly become hard to understand, hard to test, and hard to extend.

This project solves that problem by building a full-stack Focus Timer application in which:

- students can run structured study sessions,
- the system can move between `Work`, `Short Break`, and `Long Break` modes,
- the timer behavior changes according to the current mode,
- the UI remains responsive and mobile-friendly,
- the overall design clearly demonstrates the **State Pattern**.

## 3. Objectives

The main objectives of this project are:

- To design and implement a practical productivity tool for students.
- To demonstrate the State Pattern in a real application instead of only a small classroom example.
- To separate timer behavior into well-defined states.
- To provide a modern frontend interface for timer interaction.
- To support study workflow features such as work/break transitions, progress display, notifications, and sound cues.
- To build supporting backend APIs for timer, sessions, authentication, and statistics.

## 4. Scope of the Project

The project covers both frontend and backend development.

### Functional scope

- Work session timer
- Short break timer
- Long break timer
- Automatic transitions between states
- Start, pause, resume, and reset controls
- Session statistics and dashboard support
- User authentication and profile support
- Settings support
- Responsive user interface
- Countdown sound for the last 5 seconds

### Technical scope

- MERN-style architecture
- React frontend
- Node.js and Express backend
- MongoDB-ready backend structure
- REST API design
- State Pattern implementation in the timer domain

## 5. Methodology

This project follows a practical incremental development methodology. The system was built feature by feature, starting from timer logic and then moving toward interface, usability, and documentation.

### 5.1 Development approach

The methodology can be summarized in these phases:

1. **Requirement understanding**
   - Identify the main user need: structured study sessions without distraction.
   - Define timer modes and expected transitions.
   - Decide that the State Pattern is the most suitable design pattern.

2. **System design**
   - Separate the project into frontend, backend, routes, controllers, models, and state classes.
   - Model timer modes as separate state classes instead of a single conditional-heavy timer class.

3. **Implementation**
   - Create backend state classes and timer context.
   - Create API endpoints for timer operations.
   - Build React pages and reusable UI components.
   - Improve the timer interface with better layout, circular progress, sound cues, and mobile responsiveness.

4. **Validation**
   - Check timer transitions and UI behavior.
   - Build the frontend to verify there are no compile errors.
   - Review the resulting design against the original State Pattern goals.

### 5.2 Design pattern methodology

The main methodology decision in this project was to use the **State Pattern** instead of a monolithic timer class. This was done because the timer does not only store data; it behaves differently depending on its internal state.

Each state is responsible for:

- its own duration,
- its own timer logic,
- its own transition behavior,
- its own response to operations such as `start`, `pause`, `resume`, `reset`, and `tick`.

The `TimerContext` acts as the controller of the current state and delegates operations to the active state object.

## 6. System Architecture

### 6.1 High-level architecture

```mermaid
flowchart LR
    A[Student User] --> B[React Frontend]
    B --> C[Timer Components]
    B --> D[Dashboard / Settings / Auth Pages]
    B --> E[Timer Service / API Calls]
    E --> F[Express Backend]
    F --> G[Routes]
    G --> H[Controllers]
    H --> I[TimerContext]
    I --> J[WorkState]
    I --> K[ShortBreakState]
    I --> L[LongBreakState]
    H --> M[MongoDB Models]
```

### 6.2 Project structure summary

```text
SDA/
├── backend/
│   └── src/
│       ├── states/
│       ├── controllers/
│       ├── routes/
│       ├── models/
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── App.js
│       └── index.js
└── docs/
    └── PROJECT_REPORT.md
```

## 7. Detailed Design

### 7.1 State Pattern structure

```mermaid
classDiagram
    class TimerState {
      +start(context)
      +pause(context)
      +resume(context)
      +reset(context)
      +tick(context)
      +getStateName()
    }

    class WorkState
    class ShortBreakState
    class LongBreakState

    class TimerContext {
      -currentState
      -completedSessions
      +setState(state)
      +getCurrentState()
      +start()
      +pause()
      +resume()
      +reset()
      +tick()
      +getStatus()
    }

    TimerState <|-- WorkState
    TimerState <|-- ShortBreakState
    TimerState <|-- LongBreakState
    TimerContext --> TimerState : delegates to
```

### 7.2 State transition diagram

```mermaid
stateDiagram-v2
    [*] --> Work
    Work --> ShortBreak: Work completed
    Work --> LongBreak: Every 4th work session completed
    ShortBreak --> Work: Break completed
    LongBreak --> Work: Break completed
    Work --> Work: Reset
    ShortBreak --> Work: Reset
    LongBreak --> Work: Reset
```

### 7.3 User interaction flow

```mermaid
flowchart TD
    A[Open Focus Timer] --> B[Choose Work / Short Break / Long Break]
    B --> C[Press Start]
    C --> D[Countdown begins]
    D --> E{Last 5 seconds?}
    E -- Yes --> F[Play countdown sound]
    E -- No --> G[Continue timer]
    F --> H{Time finished?}
    G --> H
    H -- Yes --> I[Play transition chime]
    I --> J[Switch to next state]
    J --> D
    H -- No --> D
```

## 8. Implementation Details

### 8.1 Backend implementation

The backend is structured using Express and follows an MVC-style organization:

- **Routes** expose timer, session, and authentication endpoints.
- **Controllers** handle request processing and business logic.
- **Models** define persistent entities such as users and study sessions.
- **States** contain timer behavior according to the State Pattern.

Important backend files include:

- `backend/src/states/TimerState.js`
- `backend/src/states/WorkState.js`
- `backend/src/states/ShortBreakState.js`
- `backend/src/states/LongBreakState.js`
- `backend/src/states/TimerContext.js`
- `backend/src/controllers/timerController.js`
- `backend/src/server.js`

### 8.2 Frontend implementation

The frontend is built using React and component-based design. The timer UI was improved to feel more polished, informative, and responsive.

Important frontend files include:

- `frontend/src/pages/Timer.js`
- `frontend/src/pages/Timer.css`
- `frontend/src/components/TimerDisplay.js`
- `frontend/src/components/TimerDisplay.css`
- `frontend/src/components/Controls.js`
- `frontend/src/components/Controls.css`

### 8.3 Major UI improvements made

The timer interface was enhanced with:

- a more modern dashboard-style layout,
- a circular progress display,
- visually distinct state selector tabs,
- session information cards,
- cleaner control buttons,
- sound toggle support,
- last-5-seconds audio countdown,
- improved phone responsiveness and compact mobile spacing.

## 9. Progress of the Project

The project progressed in clear stages from logic design to usability refinement.

### Phase 1: Concept and pattern selection

- Identified the timer domain as a good fit for the State Pattern.
- Defined three main timer modes: Work, Short Break, and Long Break.
- Planned automatic transitions and timer operations.

### Phase 2: Backend core logic

- Implemented abstract state behavior in `TimerState`.
- Created concrete states for each timer mode.
- Implemented `TimerContext` to manage the current state.
- Added timer-related controller and route support.

### Phase 3: Full-stack structure

- Added authentication, sessions, and supporting endpoints.
- Organized the project into backend and frontend layers.
- Connected frontend services to backend APIs.

### Phase 4: Frontend timer interface

- Built the initial timer page and display components.
- Added start, pause, resume, and reset controls.
- Added state-based visual feedback and progress indication.

### Phase 5: UX enhancement

- Redesigned the main timer page into a more polished study dashboard.
- Added better typography, layout, and card hierarchy.
- Added progress visualization and supporting metrics.
- Improved responsiveness for smaller mobile screens.

### Phase 6: Sound and final refinement

- Added audio cues for the final 5 seconds of a running session.
- Added transition sound when one state finishes and the next begins.
- Added a sound toggle for user control.
- Verified the frontend build successfully after changes.

## 10. Results

The final project successfully demonstrates both a working student productivity tool and a clear implementation of the State Pattern.

### 10.1 Functional results

The system now provides:

- structured work and break sessions,
- automatic timer state transitions,
- a timer dashboard with progress feedback,
- sound cues during the final 5 seconds,
- mobile-friendly usage,
- a clean separation between state logic and UI logic.

### 10.2 Design pattern results

The State Pattern was successfully applied because:

- each timer state has its own class,
- state behavior is encapsulated,
- the context delegates behavior instead of hardcoding conditionals,
- the design is easier to extend with future states,
- testing and reasoning about each state is simpler.

### 10.3 User experience results

Compared to a basic timer interface, the final UI is more useful because it provides:

- clearer visual hierarchy,
- better feedback about the active state,
- visible progress,
- mobile responsiveness,
- sound-assisted session completion awareness.

## 11. Advantages of the Chosen Solution

The chosen approach gives several benefits:

- **Maintainability**: state logic is separated into dedicated classes.
- **Scalability**: new states can be added with less impact on existing code.
- **Readability**: code is easier to understand than large conditional branches.
- **Reusability**: components and services are organized cleanly.
- **User focus**: the interface supports actual student usage rather than only demonstrating theory.

## 12. Limitations

Although the project is strong as an educational and practical prototype, some limitations still exist:

- frontend timer logic and backend state logic are not yet fully unified into one live synchronized timer flow,
- persistence of active timer state across refreshes can be expanded further,
- advanced analytics and productivity insights are still limited,
- audio behavior may vary slightly across browsers because of autoplay/audio permission policies.

## 13. Future Enhancements

The project can be extended further with:

- customizable timer durations from saved user settings,
- persistent active timer recovery after browser refresh,
- study streak tracking,
- charts for weekly and monthly productivity,
- task lists integrated with timer sessions,
- notification scheduling,
- dark/light themes,
- optional ambient sounds or focus music.

## 14. Conclusion

This project demonstrates how the State Pattern can be applied to a real software product rather than only a theoretical example. The Focus Timer application solves a practical student problem while also serving as a strong Software Design and Architecture case study.

From a design perspective, the project shows that separating behavior into concrete states leads to cleaner code, easier maintenance, and better extensibility. From a product perspective, the project delivers a useful study timer with improved interface quality, sound cues, and mobile responsiveness.

Overall, the project successfully meets its educational and functional goals.

## 15. Suggested Viva / Presentation Summary

If you need to explain this project in a short oral presentation, you can say:

> This project is a Focus Timer for students built using the MERN stack and the State Pattern. The main idea is that the timer behaves differently in Work, Short Break, and Long Break modes. Instead of handling all logic with many conditions, each mode is implemented as a separate state class, and a TimerContext delegates operations to the active state. The frontend provides a modern responsive dashboard, circular progress, state selection, notifications, and sound cues for the final 5 seconds. This makes the project both practically useful and a strong demonstration of software design principles.
