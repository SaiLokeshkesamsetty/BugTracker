import React, { useState, useEffect } from 'react';
import UserService from '../services/user.service';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        retrieveUsers();
    }, []);

    const retrieveUsers = () => {
        UserService.getAllUsers()
            .then((response) => {
                setUsers(response.data);
                setLoading(false);
            })
            .catch((e) => {
                console.log(e);
                setLoading(false);
            });
    };

    // Mock data generators
    const getProjectsCount = (id) => Math.floor(Math.random() * 5) + 1;
    const getBugsResolved = (id) => Math.floor(Math.random() * 50) + 10;
    const getProductivity = (id) => (Math.random() * 2 + 3).toFixed(1);

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div className="d-flex justify-between items-center mb-4">
                <div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Team</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage team members and view performance.</p>
                </div>
                <button className="btn btn-primary shadow-lg">
                    <span>👤</span> Add User
                </button>
            </div>

            {/* Search */}
            <div className="mb-4">
                <div className="search-wrapper" style={{ position: 'relative', maxWidth: '400px' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search team members by name or email..."
                        className="input-control"
                        style={{ paddingLeft: '36px', width: '100%' }}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="text-center p-5">Loading team...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    {filteredUsers.map(user => (
                        <div className="card user-card text-center" key={user.id} style={{ padding: '2rem 1.5rem' }}>
                            <div className="d-flex justify-center mb-3">
                                <div className="avatar xl shadow-md" style={{ background: `linear-gradient(135deg, ${getRandomColor(user.id)} 0%, #6366f1 100%)` }}>
                                    {user.username.charAt(0).toUpperCase()}
                                </div>
                            </div>

                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                                {user.username}
                            </h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>{user.email}</p>

                            <div className="d-flex justify-center gap-2 mb-4">
                                {user.roles.map((role, i) => (
                                    <span key={i} className="badge badge-role">
                                        {role.replace('ROLE_', '')}
                                    </span>
                                ))}
                            </div>

                            <div className="stats-grid mb-4">
                                <div>
                                    <div className="stats-value">{getProjectsCount(user.id)}</div>
                                    <div className="stats-label">Projects</div>
                                </div>
                                <div style={{ borderLeft: '1px solid #e2e8f0', borderRight: '1px solid #e2e8f0' }}>
                                    <div className="stats-value">{getBugsResolved(user.id)}</div>
                                    <div className="stats-label">Resolved</div>
                                </div>
                                <div>
                                    <div className="stats-value text-success">{getProductivity(user.id)}★</div>
                                    <div className="stats-label">Rating</div>
                                </div>
                            </div>

                            <div className="d-flex justify-center gap-2 mt-auto">
                                <button className="btn btn-sm btn-outline w-100">View Profile</button>
                                <button className="btn btn-sm btn-light">...</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                .user-card { transition: all 0.2s; position: relative; overflow: hidden; }
                .user-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-xl); }
                
                .avatar.xl { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; color: white; border: 4px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
                
                .badge-role { background: #eef2ff; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.7rem; padding: 4px 8px; border-radius: 6px; }
                
                .stats-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; border-top: 1px solid #f1f5f9; border-bottom: 1px solid #f1f5f9; padding: 1rem 0; width: 100%; }
                .stats-value { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }
                .stats-label { font-size: 0.75rem; color: var(--text-secondary); text-transform: uppercase; margin-top: 0.25rem; }
                
                .btn-outline { border: 1px solid #e2e8f0; color: var(--text-primary); background: transparent; }
                .btn-outline:hover { border-color: var(--primary-color); color: var(--primary-color); }
            `}</style>
        </div>
    );
};

// Helper for random readable avatar colors
const getRandomColor = (id) => {
    const colors = ['#f43f5e', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b'];
    return colors[id % colors.length];
};

export default UserList;
