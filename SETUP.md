# Focus Timer - Installation & Setup Guide

## 🚀 Quick Start Guide

### Step 1: Clone the Repository
```bash
cd c:\Users\karan\OneDrive\Documents\Desktop\SDA
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Setup Backend Environment

Create `.env` file in the backend directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/focus-timer
JWT_SECRET=focus-timer-secret-key-change-in-production
CORS_ORIGIN=http://localhost:3000
```

### Step 4: Start MongoDB

**Option A: Local MongoDB**
```bash
# Windows
mongod

# macOS/Linux
brew services start mongodb-community
```

**Option B: MongoDB Atlas (Cloud)**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a cluster and get the connection string
- Update MONGODB_URI in .env

### Step 5: Start Backend Server

```bash
cd backend
npm run dev
```

Expected output:
```
╔═══════════════════════════════════════╗
║   Focus Timer Server                  ║
║   State Pattern Implementation        ║
╠═══════════════════════════════════════╣
║   Server running on port: 5000        ║
║   Environment: development            ║
║   Database: Connected                 ║
╚═══════════════════════════════════════╝
```

### Step 6: Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### Step 7: Start Frontend Server

```bash
npm start
```

The app will auto-open at `http://localhost:3000`

---

## 📋 API Testing

### Using Postman or cURL

#### Test Timer Status
```bash
curl http://localhost:5000/api/timer/demo-user/status
```

#### Start Timer
```bash
curl -X POST http://localhost:5000/api/timer/demo-user/start
```

#### Pause Timer
```bash
curl -X POST http://localhost:5000/api/timer/demo-user/pause
```

#### Reset Timer
```bash
curl -X POST http://localhost:5000/api/timer/demo-user/reset
```

#### Create Session
```bash
curl -X POST http://localhost:5000/api/sessions \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "demo-user",
    "sessionType": "Work",
    "durationMinutes": 25,
    "subject": "Math",
    "focusLevel": 5
  }'
```

---

## 🗄️ Database Schema

### Users Collection
```json
{
  "_id": ObjectId,
  "username": "string",
  "email": "string",
  "password": "string (hashed)",
  "settings": {
    "workDuration": 25,
    "shortBreakDuration": 5,
    "longBreakDuration": 15,
    "soundEnabled": true,
    "notificationsEnabled": true,
    "theme": "light"
  },
  "statistics": {
    "totalSessions": 0,
    "totalFocusTime": 0,
    "averageFocusLevel": 0,
    "currentStreak": 0
  },
  "createdAt": Date,
  "updatedAt": Date
}
```

### Sessions Collection
```json
{
  "_id": ObjectId,
  "userId": "string",
  "date": Date,
  "sessionType": "Work | Short Break | Long Break",
  "durationMinutes": 25,
  "completed": true,
  "subject": "string",
  "notes": "string",
  "focusLevel": 1-5,
  "distractions": 0,
  "createdAt": Date,
  "updatedAt": Date
}
```

---

## 📁 Project Scripts

### Backend Scripts
```bash
npm start       # Start production server
npm run dev     # Start development server with nodemon
npm test        # Run tests
```

### Frontend Scripts
```bash
npm start       # Start development server
npm run build   # Create production build
npm test        # Run tests
npm run eject   # Eject from Create React App
```

---

## 🔧 Troubleshooting

### Issue: "Cannot find module" errors
**Solution**: Run `npm install` in both frontend and backend directories

### Issue: MongoDB connection failed
**Solution**: 
- Check if MongoDB is running
- Verify connection string in .env
- For cloud: ensure IP is whitelisted

### Issue: Port 5000 already in use
**Solution**: 
```bash
# Find and kill process using port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env
PORT=5001
```

### Issue: Port 3000 already in use
**Solution**: 
```bash
# Kill process using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue: CORS errors
**Solution**: Verify CORS_ORIGIN in backend .env matches frontend URL

---

## 🧪 Testing the Application

1. **Open browser**: http://localhost:3000

2. **Test Timer Controls**:
   - Click "Start" → Timer should begin countdown
   - Click "Pause" → Timer should pause
   - Click "Reset" → Timer should reset to 25:00

3. **Test State Transitions**:
   - In developer tools console, test API:
     ```javascript
     fetch('http://localhost:5000/api/timer/demo-user/tick')
       .then(r => r.json())
       .then(d => console.log(d))
     ```

4. **View Dashboard**:
   - Click "Dashboard" tab
   - See sample statistics and session history

5. **Configure Settings**:
   - Click "Settings" tab
   - Adjust timer durations
   - Toggle notifications

---

## 📚 Learning Resources

### State Pattern
- [Refactoring Guru - State Pattern](https://refactoring.guru/design-patterns/state)
- [Design Patterns in JavaScript](https://www.patterns.dev/posts/state-pattern/)

### MERN Stack
- [Official React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com)
- [MongoDB Docs](https://docs.mongodb.com)

### Architecture Patterns
- [MVC Pattern](https://en.wikipedia.org/wiki/Model%E2%80%93view%E2%80%93controller)
- [RESTful API Design](https://restfulapi.net)

---

## 📝 Project Submission Checklist

- [ ] All files created successfully
- [ ] Backend server starts without errors
- [ ] Frontend server starts without errors
- [ ] MongoDB connection successful
- [ ] Timer states transition correctly
- [ ] API endpoints respond correctly
- [ ] UI is responsive and functional
- [ ] Code is well-documented
- [ ] Design pattern is correctly implemented

---

## 🎓 Course Requirements Fulfilled

✅ **Software Design & Architecture**
- ✓ State Design Pattern implementation
- ✓ MVC Architecture
- ✓ Separation of Concerns
- ✓ Object-Oriented Design

✅ **Full Stack Development**
- ✓ Backend (Node.js + Express)
- ✓ Frontend (React)
- ✓ Database (MongoDB)
- ✓ RESTful API

✅ **Code Quality**
- ✓ Well-organized project structure
- ✓ Comprehensive documentation
- ✓ Error handling
- ✓ Code comments and JSDoc

---

## 🎉 Next Steps

1. Deploy backend to Heroku/Railway
2. Deploy frontend to Vercel/Netlify
3. Add user authentication frontend
4. Implement WebSocket for real-time updates
5. Add email notifications
6. Create mobile app version

---

For questions or issues, refer to the main README.md file.

Happy coding! 🚀
