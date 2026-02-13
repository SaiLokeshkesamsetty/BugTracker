import React from 'react';
import AuthService from '../services/auth.service';
import { useNavigate } from 'react-router-dom';

const TopNavbar = ({ currentUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    AuthService.logout();
    navigate('/login');
    window.location.reload();
  };

  return (
    <header className="top-navbar">
      <div className="search-bar">
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
        <input type="text" placeholder="Search bugs, projects..." style={{ paddingLeft: '36px' }} />
      </div>

      <div className="navbar-actions">
        <button className="icon-btn" style={{ position: 'relative' }}>
          🔔
          <span style={{ position: 'absolute', top: -2, right: -2, width: '8px', height: '8px', background: 'var(--danger-color)', borderRadius: '50%', border: '1px solid white' }}></span>
        </button>
        <div className="user-profile">
          <div className="avatar">
            {currentUser ? currentUser.username.charAt(0).toUpperCase() : 'U'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span className="username" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{currentUser ? currentUser.username : 'Guest'}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{currentUser ? 'Developer' : 'Visitor'}</span>
          </div>
          <button onClick={handleLogout} className="btn-text">Logout</button>
        </div>
      </div>

      <style>{`
        .top-navbar {
          height: var(--header-height);
          background: rgba(255,255,255,0.8);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid var(--border-color);
          position: fixed;
          top: 0;
          right: 0;
          left: var(--sidebar-width);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          z-index: 90;
        }
        
        .search-bar {
            position: relative;
        }
        
        .search-bar input {
          width: 320px;
          padding: 0.6rem 1rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background: var(--bg-color);
          color: var(--text-primary);
          outline: none;
          transition: all 0.2s;
        }
        
        .search-bar input:focus {
            background: white;
            border-color: var(--primary-color);
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.1);
        }
        
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        
        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding-left: 1.5rem;
          border-left: 1px solid var(--border-color);
        }
        
        .avatar {
          width: 36px;
          height: 36px;
          background: var(--primary-gradient);
          color: white;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.9rem;
        }
        
        .icon-btn {
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          opacity: 0.7;
          transition: opacity 0.2s;
        }
        
        .icon-btn:hover {
            opacity: 1;
        }
        
        .btn-text {
          background: none;
          border: none;
          color: var(--text-tertiary);
          font-size: 0.75rem;
          cursor: pointer;
          margin-left: 0.5rem;
        }
        
        .btn-text:hover {
            color: var(--danger-color);
        }
      `}</style>
    </header>
  );
};

export default TopNavbar;
