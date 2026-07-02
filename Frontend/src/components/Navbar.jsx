import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationContext";

import NotificationDropdown from "./NotificationDropdown";
import HealthAssistantChatbot from "./HealthAssistantChatbot";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { unreadCount } = useNotifications();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="logo">
            🏥 AI Disease Predictor
          </Link>

          <ul className="nav-links">
            <li>
              <Link to="/">Home</Link>
            </li>

            <li>
              <Link to="/prediction">Prediction</Link>
            </li>

            {isAuthenticated ? (
              <>
                <li>
                  <Link to="/dashboard">Dashboard</Link>
                </li>

                <li>
                  <Link to="/profile">Profile</Link>
                </li>

                <li>
                  <Link to="/settings">Settings</Link>
                </li>
                <li>
                  <Link to="/notifications">Notification</Link>
                </li>

                <li>
                  <Link to="/history">History</Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/about">About</Link>
                </li>

                <li>
                  <Link to="/contact">Contact</Link>
                </li>
              </>
            )}
          </ul>

          <div className="auth-buttons">
            {isAuthenticated ? (
              <>
                <span className="welcome-text">
                  Welcome, {user?.name || "User"}
                </span>

                <button
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="login-btn">
                  Login
                </Link>

                <Link to="/register" className="register-btn">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        <style>{`
          .navbar{
            position:sticky;
            top:0;
            z-index:1000;
            width:100%;
            background:linear-gradient(90deg,#2563eb,#1d4ed8);
            color:#fff;
            padding:14px 24px;
            box-shadow:0 4px 18px rgba(0,0,0,.12);
          }

          .navbar-container{
            max-width:1400px;
            margin:auto;
            display:flex;
            justify-content:space-between;
            align-items:center;
            gap:18px;
            flex-wrap:wrap;
          }

          .logo{
            color:#fff;
            text-decoration:none;
            font-size:1.3rem;
            font-weight:700;
          }

          .nav-links{
            list-style:none;
            display:flex;
            align-items:center;
            justify-content:center;
            flex:1;
            gap:18px;
            margin:0;
            padding:0;
          }

          .nav-links a{
            color:#fff;
            text-decoration:none;
            padding:7px 10px;
            border-radius:8px;
            transition:.3s;
            font-weight:500;
          }

          .nav-links a:hover{
            background:rgba(255,255,255,.15);
          }

          .notification-item{
            display:flex;
            align-items:center;
          }

          .auth-buttons{
            display:flex;
            align-items:center;
            gap:12px;
          }

          .welcome-text{
            font-weight:500;
          }

          .login-btn,
          .register-btn,
          .logout-btn{
            padding:9px 16px;
            border:none;
            border-radius:30px;
            text-decoration:none;
            cursor:pointer;
            font-weight:600;
            transition:.3s;
          }

          .login-btn{
            background:#fff;
            color:#2563eb;
          }

          .register-btn{
            background:#16a34a;
            color:#fff;
          }

          .logout-btn{
            background:#dc2626;
            color:#fff;
          }

          .login-btn:hover,
          .register-btn:hover,
          .logout-btn:hover{
            transform:translateY(-2px);
            opacity:.9;
          }

          @media(max-width:900px){

            .navbar{
              padding:15px;
            }

            .navbar-container{
              justify-content:center;
            }

            .nav-links{
              width:100%;
              order:3;
              flex-wrap:wrap;
              margin-top:10px;
            }

            .auth-buttons{
              margin-left:0;
            }
          }

          @media(max-width:600px){

            .logo{
              font-size:1.05rem;
            }

            .auth-buttons{
              width:100%;
              justify-content:center;
            }
          }
        `}</style>
      </nav>

      {/* Floating Health Assistant Chatbot */}
      <HealthAssistantChatbot />
    </>
  );
};

export default Navbar;