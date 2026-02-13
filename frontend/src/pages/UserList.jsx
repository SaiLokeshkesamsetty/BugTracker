import React, { useState, useEffect } from 'react';
import UserService from '../services/user.service';

const DEFAULT_USERS = [
    { id: 3, username: 'dev1', email: 'dev1@example.com', roles: ['ROLE_DEVELOPER'] },
    { id: 4, username: 'dev2', email: 'dev2@example.com', roles: ['ROLE_DEVELOPER'] },
    { id: 5, username: 'tester1', email: 'tester1@example.com', roles: ['ROLE_TESTER'] },
    { id: 6, username: 'tester2', email: 'tester2@example.com', roles: ['ROLE_TESTER'] },
    { id: 7, username: 'tester3', email: 'tester3@example.com', roles: ['ROLE_TESTER'] }
];

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [newUser, setNewUser] = useState({ username: '', email: '', role: 'ROLE_DEVELOPER' });

    useEffect(() => {
        retrieveUsers();
    }, []);

    const retrieveUsers = () => {
        setLoading(true);
        try {
            let localUsers = JSON.parse(localStorage.getItem('bugtracker_users') || '[]');

            // Seed if empty or missing defaults
            let dataChanged = false;
            DEFAULT_USERS.forEach(defU => {
                if (!localUsers.some(u => u.username === defU.username)) {
                    localUsers.push(defU);
                    dataChanged = true;
                }
            });

            if (dataChanged) {
                localStorage.setItem('bugtracker_users', JSON.stringify(localUsers));
            }

            // ONE-TIME MIGRATION: Permanently remove id 1 (admin) and id 2 (user) if they exist
            if (localUsers.some(u => u.id === 1 || u.id === 2)) {
                localUsers = localUsers.filter(u => u.id !== 1 && u.id !== 2);
                localStorage.setItem('bugtracker_users', JSON.stringify(localUsers));
            }

            setUsers(localUsers);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = (e) => {
        e.preventDefault();
        if (!newUser.username || !newUser.email) return;

        const localUsers = JSON.parse(localStorage.getItem('bugtracker_users') || '[]');
        const id = localUsers.length > 0 ? Math.max(...localUsers.map(u => u.id)) + 1 : 1;

        const userToAdd = {
            id,
            username: newUser.username,
            email: newUser.email,
            roles: [newUser.role]
        };

        const updatedUsers = [...localUsers, userToAdd];
        localStorage.setItem('bugtracker_users', JSON.stringify(updatedUsers));
        setUsers(updatedUsers);
        setShowModal(false);
        setNewUser({ username: '', email: '', role: 'ROLE_DEVELOPER' });
    };

    const handleDeleteUser = (userId) => {
        if (window.confirm("Are you sure you want to remove this team member?")) {
            const localUsers = JSON.parse(localStorage.getItem('bugtracker_users') || '[]');
            const updatedUsers = localUsers.filter(u => u.id !== userId);
            localStorage.setItem('bugtracker_users', JSON.stringify(updatedUsers));
            setUsers(updatedUsers);
        }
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
        <div className="fade-in relative">
            <div className="d-flex justify-between items-center mb-4">
                <div>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Team</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage team members and view performance.</p>
                </div>
                <button className="btn btn-primary shadow-lg" onClick={() => setShowModal(true)}>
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

            {/* Add User Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in-up" style={{ maxWidth: '500px' }}>
                        <div className="d-flex justify-between items-center mb-4 border-b pb-3">
                            <h3 style={{ margin: 0, fontWeight: 700 }}>Add New Profile</h3>
                            <button onClick={() => setShowModal(false)} className="icon-btn" style={{ fontSize: '1.5rem' }}>&times;</button>
                        </div>
                        <form onSubmit={handleCreateUser}>
                            <div className="form-group mb-3">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="input-control w-100"
                                    value={newUser.username}
                                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group mb-3">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    className="input-control w-100"
                                    value={newUser.email}
                                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group mb-4">
                                <label className="form-label">Role</label>
                                <select
                                    className="input-control w-100"
                                    value={newUser.role}
                                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                                >
                                    <option value="ROLE_DEVELOPER">Developer</option>
                                    <option value="ROLE_TESTER">Tester</option>
                                    <option value="ROLE_USER">User</option>
                                    <option value="ROLE_ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="d-flex justify-end gap-2">
                                <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add Member</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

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
                                <button className="btn btn-sm btn-danger-outline" onClick={() => handleDeleteUser(user.id)} title="Delete User">
                                    🗑️
                                </button>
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
                .btn-danger-outline { border: 1px solid #fee2e2; background: #fff1f2; color: #ef4444; }
                .btn-danger-outline:hover { background: #fee2e2; border-color: #fecaca; }

                /* Modal Styles */
                .modal-overlay {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1000; backdrop-filter: blur(4px);
                }
                .modal-content {
                    background: white; padding: 2rem; border-radius: 16px;
                    width: 100%; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
                }
                .fade-in-up { animation: fadeInUp 0.3s ease-out; }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                
                .form-label { display: block; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.9rem; color: var(--text-secondary); }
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
