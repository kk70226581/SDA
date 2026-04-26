/**
 * Main App Component
 * Router setup and application layout
 */
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Timer from './pages/Timer';
import Dashboard from './pages/Dashboard';
import Rewards from './pages/Rewards';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import { getStoredSettings, subscribeToSettingsChanges } from './utils/userSettingsStorage';
import './App.css';

function App() {
  const [theme, setTheme] = useState(getStoredSettings().theme || 'light');

  useEffect(() => {
    return subscribeToSettingsChanges((settings) => {
      setTheme(settings.theme || 'light');
    });
  }, []);

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, [theme]);

  return (
    <Router>
      <div className={`app app-${theme}`}>
        <Navbar />
        <main className="app-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Timer />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
