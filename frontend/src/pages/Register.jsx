import React, { useState, useRef } from 'react';
import AuthService from '../services/auth.service';
import { Link } from 'react-router-dom';

const Register = () => {
    const form = useRef();
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [successful, setSuccessful] = useState(false);
    const [message, setMessage] = useState('');

    const handleRegister = (e) => {
        e.preventDefault();
        setMessage('');
        setSuccessful(false);

        // Default role: user (or handle role selection)
        AuthService.register(username, email, password, ['user']).then(
            (response) => {
                setMessage(response.data.message);
                setSuccessful(true);
            },
            (error) => {
                const resMessage =
                    (error.response &&
                        error.response.data &&
                        error.response.data.message) ||
                    error.message ||
                    error.toString();

                setMessage(resMessage);
                setSuccessful(false);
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
                    <h2 className="auth-title">Create an account</h2>
                    <p className="auth-subtitle">Start tracking bugs efficiently today</p>
                </div>

                <form onSubmit={handleRegister} ref={form}>
                    {!successful ? (
                        <div>
                            <div className="form-group">
                                <label htmlFor="username" className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="input-control"
                                    name="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    placeholder="Choose a username"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email" className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="input-control"
                                    name="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="name@company.com"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="password" className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="input-control"
                                    name="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    placeholder="Create a strong password"
                                />
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '0.5rem' }}>
                                    Must be at least 8 characters.
                                </p>
                            </div>

                            <button className="btn btn-primary w-100 mb-4">
                                Get Started
                            </button>
                        </div>
                    ) : (
                        <div className="text-center mb-4">
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Account created!</h3>
                        </div>
                    )}

                    {message && (
                        <div className="form-group">
                            <div
                                className={successful ? "alert alert-success" : "alert alert-danger"}
                                role="alert"
                            >
                                {message}
                            </div>
                        </div>
                    )}

                    <div className="text-center">
                        <span className="auth-subtitle">Already have an account? </span>
                        <Link to="/login" style={{ fontWeight: '600' }}>Log in</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
