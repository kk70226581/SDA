/**
 * Navbar Component
 * Navigation bar for the application
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearStoredAuth, getStoredAuth, subscribeToAuthChanges } from '../utils/authStorage';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const [authUser, setAuthUser] = useState(getStoredAuth());

  useEffect(() => {
    return subscribeToAuthChanges(setAuthUser);
  }, []);

  const handleLogout = () => {
    clearStoredAuth();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">FT</span>
          Focus Timer
        </Link>

        <ul className="navbar-menu">
          <li>
            <Link to="/" className="navbar-link">
              Timer
            </Link>
          </li>
          <li>
            <Link to="/dashboard" className="navbar-link">
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/rewards" className="navbar-link">
              Rewards
            </Link>
          </li>
          <li>
            <Link to="/progress" className="navbar-link">
              Progress
            </Link>
          </li>
          <li>
            <Link to="/settings" className="navbar-link">
              Settings
            </Link>
          </li>
          <li>
            {authUser ? (
              <div className="navbar-auth">
                <span className="navbar-user">{authUser.username}</span>
                <button type="button" className="navbar-link navbar-link-primary navbar-button" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="navbar-link navbar-link-primary">
                Login
              </Link>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
