import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../services/auth.service';

const Login = () => {
    let navigate = useNavigate();
    const form = useRef();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        setMessage('');
        setLoading(true);

        AuthService.login(username, password).then(
            () => {
                navigate('/dashboard');
                window.location.reload();
            },
            (error) => {
                const resMessage =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();

                setLoading(false);
                setMessage(resMessage);
            }
        );
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                <div className="auth-header">
                    <div className="auth-logo">
                        <span style={{ fontSize: '24px' }}>🐞</span>
                        <span>BUGTracker</span>
                    </div>
                    <h2 className="auth-title">Welcome back</h2>
                    <p className="auth-subtitle">Enter your credentials to access your account</p>
                </div>

                <form onSubmit={handleLogin} ref={form}>
                    <div className="form-group">
                        <label htmlFor="username" className="form-label">Username</label>
                        <input
                            type="text"
                            className="input-control"
                            name="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="e.g. johndoe"
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <div className="d-flex justify-between items-center mb-1">
                            <label htmlFor="password" className="form-label mb-0">Password</label>
                            <Link to="/forgot-password" style={{ fontSize: '0.8125rem', fontWeight: '500' }}>
                                Forgot password?
                            </Link>
                        </div>
                        <input
                            type="password"
                            className="input-control"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="••••••••"
                        />
                    </div>

                    <div className="form-group">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input type="checkbox" id="remember" style={{ width: '16px', height: '16px', borderRadius: '4px' }} />
                            <label htmlFor="remember" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Remember me for 30 days</label>
                        </div>
                    </div>

                    {message && (
                        <div className="form-group">
                            <div className="alert alert-danger" role="alert">
                                <span className="icon">⚠️</span> {message}
                            </div>
                        </div>
                    )}

                    <button className="btn btn-primary w-100 mb-4" disabled={loading}>
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm" style={{ width: '1rem', height: '1rem', borderWidth: '2px', borderStyle: 'solid', borderColor: 'white white transparent transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></span>
                                <span>Signing in...</span>
                                <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                            </>
                        ) : (
                            <>Sign in <span style={{ marginLeft: '4px' }}>→</span></>
                        )}
                    </button>

                    <div className="text-center">
                        <span className="auth-subtitle">Don't have an account? </span>
                        <Link to="/register" style={{ fontWeight: '600' }}>Sign up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
