import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  // Added Sprints, Reports, Settings as placeholders
  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/projects', label: 'Projects', icon: '📁' },
    { path: '/bugs', label: 'Issues', icon: '🐞' }, // Renamed Bugs to Issues for enterprise feel
    { path: '/users', label: 'Team', icon: '👥' },
    { path: '/sprints', label: 'Sprints', icon: '🏃' },
    { path: '/reports', label: 'Reports', icon: '📈' },
    { path: '/settings', label: 'Settings', icon: '⚙️' },
  ];

  // Additional bottom menu for documentation or help
  const bottomMenuItems = [
    { path: '/help', label: 'Help & Support', icon: '❓' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '10px', fontSize: '18px' }}>🐞</div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.025em', color: 'white', margin: 0 }}>
          BUG<span style={{ fontWeight: '400', opacity: 0.8 }}>Tracker</span>
        </h2>
      </div>

      <div className="sidebar-content">
        <nav className="sidebar-nav">
          <div className="nav-section-label">Main Menu</div>
          <ul>
            {menuItems.map((item) => (
              <li key={item.path} style={{ marginBottom: '0.25rem' }}>
                <Link
                  to={item.path}
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="sidebar-nav mt-auto">
          <div className="nav-section-label">Other</div>
          <ul>
            {bottomMenuItems.map((item) => (
              <li key={item.path} style={{ marginBottom: '0.25rem' }}>
                <Link
                  to={item.path}
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <style>{`
        .sidebar {
          width: var(--sidebar-width);
          background-color: var(--sidebar-bg);
          color: var(--text-tertiary);
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          display: flex;
          flex-direction: column;
          z-index: 100;
          border-right: 1px solid rgba(255,255,255,0.05);
          box-shadow: 4px 0 24px rgba(0,0,0,0.1);
        }
        
        .sidebar-header {
          height: var(--header-height);
          display: flex;
          align-items: center;
          padding: 0 1.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .sidebar-content {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            padding: 1.5rem 0;
        }
        
        .sidebar-nav {
          padding: 0 0.75rem;
          margin-bottom: 2rem;
        }
        
        .nav-section-label {
            padding: 0 0.75rem 0.5rem 0.75rem;
            fontSize: 0.75rem;
            fontWeight: 600;
            color: #475569;
            textTransform: uppercase;
            letter-spacing: 0.05em;
        }

        .mt-auto { margin-top: auto; }
        
        .nav-link {
          display: flex;
          align-items: center;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          color: #94a3b8;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid transparent;
        }
        
        .nav-link:hover {
          background-color: rgba(255,255,255,0.05);
          color: white;
          transform: translateX(4px);
        }
        
        .nav-link.active {
          background: linear-gradient(90deg, rgba(99, 102, 241, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%);
          color: #818cf8;
          border: 1px solid rgba(99, 102, 241, 0.2);
        }
        
        .nav-icon {
          margin-right: 0.75rem;
          font-size: 1.1rem;
          opacity: 0.8;
        }
        
        .nav-link.active .nav-icon {
            opacity: 1;
            filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.5));
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
