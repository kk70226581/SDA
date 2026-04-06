# ⚡ Quick Reference Guide

## 🚀 Start Here (Choose Your Path)

### First Time? Start Here
1. Read [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) (5 min)
2. Follow [SETUP.md](./SETUP.md) (10 min)
3. Run: `cd backend && npm install && npm run dev`
4. Run: `cd frontend && npm install && npm start`
5. Visit: http://localhost:3000

### Want to Understand the Design Pattern?
1. Read [DESIGN_PATTERN.md](./DESIGN_PATTERN.md) (15 min)
2. Open [backend/src/states/](./backend/src/states/)
3. Follow the state transitions
4. Try modifying a state class

### Want to Deploy?
1. Deploy backend to Heroku/Railway
2. Deploy frontend to Vercel/Netlify
3. Update API URL in frontend .env

---

## 📋 Key Files

### Must Read
- `PROJECT_SUMMARY.md` - Overview
- `README.md` - Full documentation
- `SETUP.md` - Installation steps
- `DESIGN_PATTERN.md` - Pattern explanation

### Backend - State Pattern (READ THESE)
- `backend/src/states/TimerState.js` - Abstract base
- `backend/src/states/WorkState.js` - Work implementation
- `backend/src/states/ShortBreakState.js` - Break implementation
- `backend/src/states/TimerContext.js` - Context class

### Backend - API
- `backend/src/server.js` - Server entry point
- `backend/src/routes/timerRoutes.js` - Timer endpoints
- `backend/src/controllers/timerController.js` - Timer logic

### Frontend - Main Pages
- `frontend/src/pages/Timer.js` - Timer page
- `frontend/src/pages/Dashboard.js` - Stats dashboard
- `frontend/src/pages/Settings.js` - User settings

---

## 🎯 Quick Commands

### Backend
```bash
cd backend
npm install              # Install dependencies
npm run dev             # Start development server (port 5000)
npm test                # Run tests
npm start               # Run production
```

### Frontend
```bash
cd frontend
npm install             # Install dependencies
npm start               # Start dev server (port 3000)
npm run build           # Build for production
npm test                # Run tests
```

### MongoDB
```bash
mongod                  # Start MongoDB (macOS/Linux)
# Or use MongoDB Atlas cloud version
```

---

## 🏗️ State Pattern Quick Reference

```javascript
// 1. Abstract State
class TimerState {
  start(context) { }
  tick(context) { }
  pause(context) { }
  reset(context) { }
  getStateName() { }
}

// 2. Concrete States
class WorkState extends TimerState {
  // Implements Work behavior
}

class ShortBreakState extends TimerState {
  // Implements Break behavior
}

// 3. Context
class TimerContext {
  currentState = new WorkState();
  
  setState(state) { this.currentState = state; }
  start() { return this.currentState.start(this); }
  tick() { return this.currentState.tick(this); }
}

// 4. Use It
const timer = new TimerContext();
timer.start();
timer.tick();
timer.reset();
```

---

## 🔌 API Quick Reference

### Timer
```
GET  /api/timer/{userId}/status      ← Get current status
POST /api/timer/{userId}/start       ← Start timer
POST /api/timer/{userId}/pause       ← Pause timer
POST /api/timer/{userId}/reset       ← Reset timer
```

### Sessions
```
GET  /api/sessions/{userId}          ← Get all sessions
POST /api/sessions                   ← Create new session
```

### Auth
```
POST /api/auth/register              ← Register user
POST /api/auth/login                 ← Login user
```

---

## 📁 Project Structure

```
SDA/
├── backend/
│   └── src/
│       ├── states/          ← STATE PATTERN HERE
│       ├── models/
│       ├── controllers/
│       ├── routes/
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── App.js
└── Documentation files
```

---

## ⚙️ Configuration

### Backend .env
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/focus-timer
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000
```

### Frontend .env
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🧪 Testing Quick Reference

### Test Timer Start
```bash
curl http://localhost:5000/api/timer/demo-user/start
```

### Test Timer Status
```bash
curl http://localhost:5000/api/timer/demo-user/status
```

### Create Session
```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{"userId":"demo-user","sessionType":"Work","durationMinutes":25,"focusLevel":5}'
```

---

## 🔍 File Location Guide

### Want to modify...
| Goal | File |
|------|------|
| Work duration | `backend/src/states/WorkState.js` line 10 |
| Break duration | `backend/src/states/ShortBreakState.js` line 10 |
| Timer display | `frontend/src/components/TimerDisplay.js` |
| Add new state | Create `backend/src/states/CustomState.js` |
| Change API URL | `frontend/src/services/timerService.js` line 3 |
| Change colors | `frontend/src/index.css` lines 1-20 |

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5000 in use | Change `PORT=5001` in `.env` |
| Port 3000 in use | `npm start -- --port 3001` |
| MongoDB error | Ensure MongoDB is running or use Atlas |
| CORS error | Check `CORS_ORIGIN` in backend `.env` |
| npm modules error | Delete `node_modules` and run `npm install` |
| App not responding | Check if both servers are running |

---

## 📊 Project Stats

- **Total Files**: 50+
- **Lines of Code**: 3000+
- **Backend Classes**: 15
- **Frontend Components**: 10
- **API Endpoints**: 13
- **Documentation Pages**: 5

---

## 🎓 Learning Checklist

- [ ] Read PROJECT_SUMMARY.md
- [ ] Run setup steps from SETUP.md
- [ ] See timer working in browser
- [ ] Read DESIGN_PATTERN.md
- [ ] Study TimerState.js
- [ ] Study WorkState.js
- [ ] Understand state transitions
- [ ] Explore API endpoints
- [ ] Review React components
- [ ] Run tests
- [ ] Customize the app
- [ ] Deploy to cloud

---

## 💡 Pro Tips

1. **Use Postman** for API testing (easier than cURL)
2. **Check browser console** for JavaScript errors
3. **Use VS Code REST Client** extension for API calls
4. **Read code comments** for implementation details
5. **Test one thing at a time** when debugging
6. **Keep .env files secret** - never commit them
7. **Use Ctrl+Shift+K** to delete lines in VS Code
8. **Use Ctrl+/** to comment/uncomment in VS Code

---

## 🔗 Useful Links

- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Docs](https://docs.mongodb.com)
- [Design Patterns](https://refactoring.guru/design-patterns)
- [REST API Best Practices](https://restfulapi.net)

---

## 📞 Need Help?

1. **Check SETUP.md** - Most issues covered there
2. **Review code comments** - Developers left notes
3. **Read DESIGN_PATTERN.md** - Explains the pattern
4. **Check browser console** - Shows JavaScript errors
5. **Check terminal output** - Shows server errors

---

## ✅ Checklist for Submission

- [ ] Backend server runs on port 5000
- [ ] Frontend app runs on port 3000
- [ ] Can start/pause/reset timer
- [ ] State transitions work
- [ ] Dashboard shows stats
- [ ] All documentation files present
- [ ] Code is well-commented
- [ ] No console errors
- [ ] No unhandled exceptions

---

## 🎉 You're Ready!

Everything is set up and documented. Start with [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) and follow the steps in [SETUP.md](./SETUP.md).

**Happy coding! 🚀**

---

**Last Updated**: April 5, 2026
**Version**: 1.0.0
**Status**: ✅ Complete & Ready to Use
