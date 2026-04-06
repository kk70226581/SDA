# Focus Timer PPT Content

## Slide 1: Title Slide

**Project Title:** Focus Timer  
**Subtitle:** A Study Session Management System Using the State Pattern  
**Course:** Software Design and Architecture  
**Prepared By:** Karan  

**Presenter note:**  
This project is a full-stack focus timer built for students. It demonstrates how the State Pattern can be used in a real application to manage changing timer behavior cleanly.

---

## Slide 2: Problem Statement

- Students often study without a proper structure.
- They either work too long without rest or take breaks inconsistently.
- A normal stopwatch only counts time and does not manage study flow.
- The timer needs to behave differently in `Work`, `Short Break`, and `Long Break` modes.
- Managing all these behaviors in one class would create too many conditionals and reduce maintainability.

**Presenter note:**  
The main software problem is not only counting time. The real problem is handling multiple timer behaviors and transitions in a clean, scalable, and understandable design.

---

## Slide 3: Project Objectives

- Build a practical productivity tool for students.
- Apply the **State Pattern** in a real project.
- Separate timer logic into independent state classes.
- Provide a responsive and modern UI.
- Support session flow, sound alerts, settings, and dashboard tracking.
- Use a full-stack architecture with frontend, backend, and database support.

---

## Slide 4: Proposed Solution

- Develop a **Focus Timer** based on the Pomodoro technique.
- Support three main timer states:
  - `Work`
  - `Short Break`
  - `Long Break`
- Automatically move between states after completion.
- Allow user actions such as `Start`, `Pause`, `Resume`, `Reset`, and `Skip`.
- Save user sessions and display them on a dashboard.

---

## Slide 5: Why State Pattern?

- The timer changes behavior depending on its current mode.
- Each mode has:
  - different duration,
  - different transition rule,
  - different response to timer actions.
- The State Pattern helps:
  - remove large `if-else` blocks,
  - improve readability,
  - improve extensibility,
  - keep logic modular.

**Short explanation:**  
Instead of one big timer class handling every case, each state handles its own behavior and the context delegates to it.

---

## Slide 6: System Architecture Overview

```mermaid
flowchart LR
    A[User] --> B[React Frontend]
    B --> C[Components and Pages]
    B --> D[API Services]
    D --> E[Express Backend]
    E --> F[Routes]
    F --> G[Controllers]
    G --> H[TimerContext]
    H --> I[WorkState]
    H --> J[ShortBreakState]
    H --> K[LongBreakState]
    G --> L[MongoDB Models]
```

**Presenter note:**  
The frontend handles user interaction, the backend handles business logic, and the State Pattern is implemented in the timer domain through `TimerContext` and concrete state classes.

---

## Slide 7: Technology Stack

### Frontend

- React
- React Router
- Axios
- CSS

### Backend

- Node.js
- Express.js
- JWT Authentication
- Bcrypt

### Database

- MongoDB

---

## Slide 8: High-Level Modules

### Frontend Modules

- Login / Signup
- Timer Page
- Dashboard
- Settings
- Reusable Components

### Backend Modules

- Authentication
- Timer Management
- Session Management
- User Settings
- State Classes

---

## Slide 9: Project Structure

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
│       ├── utils/
│       └── App.js
└── docs/
    ├── PROJECT_REPORT.md
    └── SDA_PPT_CONTENT.md
```

---

## Slide 10: State Pattern Class Diagram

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

**Presenter note:**  
`TimerState` is the abstract base class. `WorkState`, `ShortBreakState`, and `LongBreakState` implement their own rules. `TimerContext` keeps track of the active state and delegates operations to it.

---

## Slide 11: State Transition Diagram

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

---

## Slide 12: Methodology

- Requirement understanding
- Pattern selection
- System design
- Backend implementation
- Frontend implementation
- UI enhancement
- Validation and testing

### Development style

- Incremental development
- Feature-by-feature refinement
- Continuous UI improvement
- Final documentation and deployment support

---

## Slide 13: Backend Design

- Express server handles API requests.
- Routes forward requests to controllers.
- Controllers process business logic.
- Models manage user and session data.
- `TimerContext` manages current state behavior.
- State classes encapsulate timer rules.

**Main backend areas:**

- `authController.js`
- `timerController.js`
- `sessionController.js`
- `TimerContext.js`
- `WorkState.js`
- `ShortBreakState.js`
- `LongBreakState.js`

---

## Slide 14: Frontend Design

- Built with React using reusable components.
- Main pages:
  - Login
  - Register
  - Timer
  - Dashboard
  - Settings
- Timer page includes:
  - circular timer display,
  - timer controls,
  - sound toggle,
  - presets,
  - mobile responsiveness.

---

## Slide 15: Main Features

- Work, short break, and long break sessions
- Automatic state transitions
- Start, pause, resume, reset, and skip controls
- Login and signup
- User-specific settings
- Dashboard with session history
- Sound alerts in the last 5 seconds
- Dark mode support
- Responsive UI for desktop and mobile

---

## Slide 16: Timer Workflow

```mermaid
flowchart TD
    A[Open App] --> B[Login or Register]
    B --> C[Open Timer]
    C --> D[Select State or Preset]
    D --> E[Press Start]
    E --> F[Countdown Begins]
    F --> G{Time Finished?}
    G -- No --> F
    G -- Yes --> H[Save Session]
    H --> I[Play Sound]
    I --> J[Move to Next State]
```

---

## Slide 17: Challenges Faced

- Managing different timer behaviors without complex conditional logic
- Connecting frontend state with backend persistence
- Making settings apply correctly to timer durations
- Fixing login/signup and saved user state
- Saving session history for each logged-in user
- Improving readability and responsiveness of the UI
- Handling sound behavior across browser restrictions

---

## Slide 18: Solutions Implemented

- Used the State Pattern for clean timer behavior separation
- Added shared auth storage for login state
- Applied user-specific settings to timer logic
- Added local and backend-based session persistence
- Improved dashboard integration with saved sessions
- Refined UI for readability, mobile support, and better aesthetics

---

## Slide 19: Results

### Functional Results

- Timer works across three major states
- State transitions are managed cleanly
- User login, settings, and dashboard are integrated
- Completed sessions can be saved and viewed
- Frontend is responsive and more polished

### Design Results

- Reduced complexity in timer logic
- Better maintainability
- Easier future extension
- Clear demonstration of a design pattern in a real project

---

## Slide 20: Advantages of the Project Design

- Clear separation of concerns
- Better code readability
- Easier testing and maintenance
- Strong fit between problem and design pattern
- Practical use case for students
- Scalable structure for future features

---

## Slide 21: Limitations

- Some advanced analytics are still limited
- Timer synchronization can be improved further across refreshes and devices
- Audio behavior can vary depending on browser permissions
- More automated testing can be added

---

## Slide 22: Future Enhancements

- Study streak tracking
- Weekly and monthly charts
- Task-to-session linking
- Better notifications
- Full cloud synchronization for active timers
- Additional themes
- Ambient focus sounds
- Admin or analytics panel

---

## Slide 23: Conclusion

- The project successfully demonstrates the **State Pattern** in a real system.
- It solves a practical student productivity problem.
- The architecture separates frontend, backend, database, and timer state logic effectively.
- The final result is both academically relevant and practically useful.

**Closing line:**  
This project shows that software design patterns are not only theoretical concepts; they can directly improve maintainability, readability, and user experience in real applications.

---

## Slide 24: Viva Questions You May Be Asked

### Why did you choose the State Pattern?

Because timer behavior changes depending on the current mode, and the State Pattern organizes that behavior cleanly.

### Why not use simple if-else conditions?

That approach becomes harder to maintain and extend when states and rules grow.

### What is the role of TimerContext?

It stores the current state and delegates operations to that state object.

### What are the main benefits of your architecture?

Separation of concerns, better maintainability, modularity, and scalability.

### Can this project be extended?

Yes. New timer modes, analytics, themes, and synchronization features can be added.

---

## Slide 25: Demo Flow

For the live demo, show this order:

1. Register or login
2. Open timer page
3. Start a work session
4. Show state switching
5. Open settings and change duration/theme
6. Show dashboard and saved sessions
7. Explain backend state classes briefly

---

## Slide 26: Thank You

**Thank You**  
Questions and Answers

