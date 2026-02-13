import { useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import AuthService from './services/auth.service'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ProjectList from './pages/ProjectList'
import ProjectDetails from './pages/ProjectDetails'
import BugList from './pages/BugList'
import UserList from './pages/UserList'
import Reports from './pages/Reports'
import Sidebar from './components/Sidebar'
import TopNavbar from './components/TopNavbar'

function App() {
  const [currentUser, setCurrentUser] = useState(undefined);
  const location = useLocation();

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/';

  return (
    <div className="app-container">
      {!isAuthPage && currentUser && <Sidebar />}

      <div className={!isAuthPage && currentUser ? 'main-content' : 'w-100'}>
        {!isAuthPage && currentUser && <TopNavbar currentUser={currentUser} />}

        <div className={!isAuthPage && currentUser ? 'content-wrapper' : ''}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectList />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/bugs" element={<BugList />} />
            <Route path="/users" element={<UserList />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

function Home() {
  return (
    <div className="auth-wrapper">
      <div className="auth-card text-center">
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🐞</div>
        <h2 style={{ marginBottom: '0.5rem', fontWeight: 800 }}>BUGTracker</h2>
        <p className="mb-4 text-muted">Enterprise Grade Bug Tracking System</p>
        <div className="d-flex gap-3 justify-content-center">
          <a href="/login" className="btn btn-primary">Login</a>
          <a href="/register" className="btn btn-secondary">Sign Up</a>
        </div>
      </div>
    </div>
  );
}

export default App
