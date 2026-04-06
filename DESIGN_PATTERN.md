# Design Pattern Documentation: State Pattern

## 📖 Overview

This Focus Timer application implements the **State Pattern**, a behavioral design pattern that allows an object to alter its behavior when its internal state changes. The pattern appears to change its class without actually changing it.

## 🎯 Problem Statement

Without the State Pattern, handling different timer states would require:

```javascript
// Without State Pattern - Bad Approach
class Timer {
  constructor() {
    this.state = 'work'; // 'work', 'shortBreak', 'longBreak'
    this.timeRemaining = 25 * 60;
  }

  start() {
    if (this.state === 'work') {
      // Work logic
    } else if (this.state === 'shortBreak') {
      // Short break logic
    } else if (this.state === 'longBreak') {
      // Long break logic
    }
  }

  tick() {
    if (this.state === 'work') {
      // Work tick logic
    } else if (this.state === 'shortBreak') {
      // Short break tick logic
    } else if (this.state === 'longBreak') {
      // Long break tick logic
    }
  }
}
```

**Problems:**
- Many conditional statements
- Logic is scattered and mixed
- Hard to add new states
- Difficult to understand and test
- Violates Single Responsibility Principle

## ✅ Solution: State Pattern

### Class Diagram

```
        ┌──────────────────┐
        │   TimerState     │
        │   (Abstract)     │
        └────────┬─────────┘
                 │
        ┌────────┴──────────┬──────────────────┐
        │                   │                  │
    ┌───▼─────────┐  ┌──────▼──────┐  ┌──────▼──────────┐
    │  WorkState  │  │ShortBreak   │  │ LongBreakState  │
    │             │  │State        │  │                 │
    └─────────────┘  └─────────────┘  └─────────────────┘

        ┌──────────────────┐
        │  TimerContext    │
        │  (uses state)    │
        └──────────────────┘
```

### Implementation

#### 1. Abstract State Class

[TimerState.js](./backend/src/states/TimerState.js)

```javascript
class TimerState {
  start(context) { throw new Error('Must implement start()'); }
  pause(context) { throw new Error('Must implement pause()'); }
  resume(context) { throw new Error('Must implement resume()'); }
  reset(context) { throw new Error('Must implement reset()'); }
  tick(context) { throw new Error('Must implement tick()'); }
  getStateName() { throw new Error('Must implement getStateName()'); }
}
```

**Key Concepts:**
- Defines interface for all concrete states
- Each method must be implemented by subclasses
- Receives `context` parameter for state transitions

#### 2. Concrete State Classes

##### WorkState
[WorkState.js](./backend/src/states/WorkState.js)

```javascript
class WorkState extends TimerState {
  constructor() {
    super();
    this.duration = 25 * 60;
    this.timeRemaining = 25 * 60;
    this.isRunning = false;
  }

  start(context) {
    this.isRunning = true;
    return { state: 'Work', timeRemaining: this.timeRemaining };
  }

  tick(context) {
    if (this.isRunning && this.timeRemaining > 0) {
      this.timeRemaining--;
      
      // Auto-transition to next state
      if (this.timeRemaining === 0) {
        context.setState(new ShortBreakState());
        return { stateChanged: true };
      }
      return { state: 'Work', timeRemaining: this.timeRemaining };
    }
  }
}
```

##### ShortBreakState
[ShortBreakState.js](./backend/src/states/ShortBreakState.js)

- Duration: 5 minutes
- Transitions to WorkState when complete

##### LongBreakState
[LongBreakState.js](./backend/src/states/LongBreakState.js)

- Duration: 15 minutes
- Transitions to WorkState when complete

#### 3. Context Class

[TimerContext.js](./backend/src/states/TimerContext.js)

```javascript
class TimerContext {
  constructor() {
    this.currentState = new WorkState();
  }

  setState(state) {
    this.currentState = state;
  }

  start() {
    return this.currentState.start(this);
  }

  pause() {
    return this.currentState.pause(this);
  }

  tick() {
    return this.currentState.tick(this);
  }
}
```

**Responsibilities:**
- Maintains current state
- Delegates requests to state object
- Provides interface to client code
- Handles state transitions

## 🔄 State Transitions

### Timeline

```
Work State (25 min)
    ↓ [Time expires]
Short Break State (5 min)
    ↓ [Time expires]
Work State (25 min)
    ↓ [Time expires]
Short Break State (5 min)
    ↓ [Time expires]
Work State (25 min)
    ↓ [Time expires]
Short Break State (5 min)
    ↓ [Time expires]
Work State (25 min)
    ↓ [Time expires]
Long Break State (15 min)
    ↓ [Time expires]
Work State (25 min)
    ↓ ...continues...
```

## 💡 Usage Example

```javascript
// Create timer context
const timer = new TimerContext();

// Start work session
timer.start();  // Returns: { state: 'Work', timeRemaining: 1500 }

// Simulate time passing
timer.tick();   // Returns: { state: 'Work', timeRemaining: 1499 }
timer.tick();   // Returns: { state: 'Work', timeRemaining: 1498 }

// When work time expires (after 25 minutes)
timer.tick();   // Returns: { state: 'Short Break', timeRemaining: 300, stateChanged: true }

// Pause
timer.pause();  // Returns: { state: 'Short Break', isRunning: false }

// Resume
timer.resume(); // Returns: { state: 'Short Break', isRunning: true }

// Reset
timer.reset();  // Returns: { state: 'Work', timeRemaining: 1500 }
```

## ✨ Advantages

### 1. **Single Responsibility**
Each state class handles one specific behavior

```javascript
// WorkState only knows about work behavior
class WorkState {
  start() { /* work-specific logic */ }
  tick() { /* work-specific tick */ }
}
```

### 2. **Open/Closed Principle**
Open for extension, closed for modification

```javascript
// To add new state, just create new class
class PomodoroState extends TimerState {
  // New implementation
}

// No need to modify existing code
```

### 3. **Encapsulation**
State behavior is encapsulated in its own class

### 4. **Reduced Conditional Logic**
No long if-else chains

```javascript
// With State Pattern - Clean
timer.tick(); // Delegates to current state

// vs Without Pattern - Messy
if (state === 'work') { /* work logic */ }
else if (state === 'short') { /* short logic */ }
else if (state === 'long') { /* long logic */ }
```

### 5. **Easy to Test**
Each state can be tested independently

```javascript
// Test WorkState
const workState = new WorkState();
workState.start();
assert(workState.isRunning === true);

// Test ShortBreakState
const breakState = new ShortBreakState();
breakState.start();
assert(breakState.isRunning === true);
```

### 6. **Easy to Extend**
Adding new states is straightforward

```javascript
// Add custom break state
class CustomBreakState extends TimerState {
  constructor() {
    super();
    this.duration = 10 * 60;
  }
  // Implement required methods
}
```

## 📊 Class Relationships

### Context Knows State
```javascript
class TimerContext {
  currentState; // Reference to TimerState
  
  setState(state) {
    this.currentState = state;
  }
}
```

### State Knows Context (for transitions)
```javascript
class WorkState extends TimerState {
  tick(context) { // Receives context
    // Can call context.setState() for transitions
    context.setState(new ShortBreakState());
  }
}
```

## 🔀 Design Pattern Comparison

### State Pattern vs Strategy Pattern

| Aspect | State Pattern | Strategy Pattern |
|--------|---------------|------------------|
| **Purpose** | Change behavior based on state | Switch algorithms/strategies |
| **State Changes** | Internal transitions | Client chooses strategy |
| **Multiple Uses** | One context per user | Multiple operations |
| **Focus** | State ownership | Algorithm selection |

### State Pattern vs Template Method

| Aspect | State Pattern | Template Method |
|--------|---------------|-----------------|
| **Implementation** | Composition | Inheritance |
| **Flexibility** | Runtime changes | Compile-time |
| **Complexity** | More classes | Fewer classes |

## 🏆 Real-World Applications

1. **Traffic Light Systems**
   - States: Red, Yellow, Green
   - Transitions: Red → Green → Yellow → Red

2. **E-commerce Orders**
   - States: Pending, Processing, Shipped, Delivered
   - Transitions: Pending → Processing → Shipped → Delivered

3. **Document Editors**
   - States: Editing, ReadOnly, Locked
   - Different operations available in each state

4. **Game Characters**
   - States: Idle, Running, Jumping, Falling
   - Different behaviors based on state

## 📝 Key Takeaways

1. **State Pattern enables polymorphic behavior** based on internal state
2. **Each state is a separate class** with its own implementation
3. **Context delegates to state objects** instead of using conditionals
4. **States can transition** by calling `context.setState()`
5. **Easy to add new states** without modifying existing code

## 🎓 Questions to Consider

1. What would happen if we needed 10 different states?
2. How would you test individual states?
3. Can states be singletons or shared across contexts?
4. How would you persist state transitions?
5. Could you add state logging or analytics?

---

**This design pattern is fundamental to writing maintainable, scalable software!**
