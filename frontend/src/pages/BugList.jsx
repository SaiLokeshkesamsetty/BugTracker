import React, { useState, useEffect } from 'react';
import BugService from '../services/bug.service';
import ProjectService from '../services/project.service';
import BugForm from '../components/BugForm';
import { useSearchParams } from 'react-router-dom';

const DEFAULT_BUGS = [
    {
        id: 1001,
        title: "Payment Gateway Failure",
        description: "Transactions fail intermittently during checkout.",
        status: "CRITICAL",
        priority: "HIGH",
        severity: "CRITICAL",
        projectId: 101, // ShopEase
        projectName: "ShopEase – E-Commerce Website",
        createdAt: new Date().toISOString(),
        assignee: "Unassigned"
    },
    {
        id: 1002,
        title: "Video Buffering Issues",
        description: "Course videos buffer indefinitely on slow connections.",
        status: "NEW",
        priority: "MEDIUM",
        severity: "MAJOR",
        projectId: 102, // EduSmart
        projectName: "EduSmart – E-Learning Platform",
        createdAt: new Date().toISOString(),
        assignee: "Unassigned"
    },
    {
        id: 1003,
        title: "Incorrect Patient Data",
        description: "Patient age is displayed incorrectly in the dashboard.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        severity: "MAJOR",
        projectId: 103, // MediCare+
        projectName: "MediCare+ – Hospital Management System",
        createdAt: new Date().toISOString(),
        assignee: "Unassigned"
    },
    {
        id: 1004,
        title: "Login Timeout Error",
        description: "Users are logged out unexpectedly after 5 minutes.",
        status: "NEW",
        priority: "LOW",
        severity: "MINOR",
        projectId: 101, // ShopEase
        projectName: "ShopEase – E-Commerce Website",
        createdAt: new Date().toISOString(),
        assignee: "Unassigned"
    }
];

const DEFAULT_USERS = [
    { id: 3, username: 'dev1', email: 'dev1@example.com', roles: ['ROLE_DEVELOPER'] },
    { id: 4, username: 'dev2', email: 'dev2@example.com', roles: ['ROLE_DEVELOPER'] },
    { id: 5, username: 'tester1', email: 'tester1@example.com', roles: ['ROLE_TESTER'] },
    { id: 6, username: 'tester2', email: 'tester2@example.com', roles: ['ROLE_TESTER'] },
    { id: 7, username: 'tester3', email: 'tester3@example.com', roles: ['ROLE_TESTER'] }
];

const BugList = () => {
    const [bugs, setBugs] = useState([]);
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [selectedPriority, setSelectedPriority] = useState('All');
    const [selectedProject, setSelectedProject] = useState('All');
    const [searchParams] = useSearchParams();

    // Modal state
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const projectIdFromUrl = searchParams.get('projectId');
        if (projectIdFromUrl) {
            setSelectedProject(String(projectIdFromUrl));
        }
        retrieveData();
    }, [searchParams]);

    const retrieveData = () => {
        setLoading(true);
        try {
            let localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');

            // SEEDING DEFAULT BUGS
            let dataChanged = false;
            DEFAULT_BUGS.forEach(defB => {
                if (!localBugs.some(b => b.id === defB.id)) {
                    localBugs.push(defB);
                    dataChanged = true;
                }
            });

            if (dataChanged) {
                localStorage.setItem('bugtracker_bugs', JSON.stringify(localBugs));
                console.log("Seeded default bugs into localStorage.");
            }

            // Fetch users from LocalStorage or SEED if missing
            let localUsers = JSON.parse(localStorage.getItem('bugtracker_users') || '[]');
            let usersChanged = false;
            DEFAULT_USERS.forEach(defU => {
                if (!localUsers.some(u => u.username === defU.username)) {
                    localUsers.push(defU);
                    usersChanged = true;
                }
            });
            if (usersChanged) {
                localStorage.setItem('bugtracker_users', JSON.stringify(localUsers));
            }
            setUsers(localUsers);

            setBugs(localBugs);
            setProjects(localProjects);
            setIsOffline(true);
        } catch (error) {
            console.error("Error loading local data:", error);
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBug = (projectId, bugData) => {
        try {
            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');

            // Resolve assignee to full object if ID is provided
            let assigneeObj = 'Unassigned';
            if (bugData.assignee && bugData.assignee.id) {
                const foundUser = users.find(u => String(u.id) === String(bugData.assignee.id));
                assigneeObj = foundUser || 'Unassigned';
            } else if (typeof bugData.assignee === 'string') {
                assigneeObj = bugData.assignee;
            }

            const newBug = {
                ...bugData,
                id: Date.now(),
                projectId: projectId,
                projectName: projects.find(p => String(p.id) === String(projectId))?.name || 'Unknown',
                status: 'NEW',
                assignee: assigneeObj
            };
            const updatedBugs = [...localBugs, newBug];
            setBugs(updatedBugs);
            localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedBugs));
            setShowModal(false);
        } catch (error) {
            console.error("Create bug failed:", error);
            alert("Failed to create issue.");
        }
    };

    const handleUpdateStatus = (bugId, newStatus) => {
        try {
            const updatedBugs = bugs.map(b => b.id === bugId ? { ...b, status: newStatus } : b);
            setBugs(updatedBugs);
            localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedBugs));
        } catch (error) {
            console.error("Status update failed:", error);
            alert("Failed to update status.");
        }
    };

    const handleAssigneeChange = (bugId, userId) => {
        try {
            const assigneeObj = users.find(u => String(u.id) === String(userId)) || 'Unassigned';
            const updatedBugs = bugs.map(b => b.id === bugId ? { ...b, assignee: assigneeObj } : b);
            setBugs(updatedBugs);
            localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedBugs));
        } catch (error) {
            console.error("Assignee update failed:", error);
            alert("Failed to assign user.");
        }
    };

    const handleDeleteBug = (bugId) => {
        if (window.confirm("Delete this issue?")) {
            try {
                const updatedBugs = bugs.filter(b => b.id !== bugId);
                setBugs(updatedBugs);
                localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedBugs));
            } catch (error) {
                console.error("Failed to delete bug:", error);
                alert("Failed to delete bug.");
            }
        }
    };

    const statusStyles = {
        'NEW': { bg: '#e0f2fe', color: '#0369a1', label: 'New' },
        'IN_PROGRESS': { bg: '#fff7ed', color: '#c2410c', label: 'In Progress' },
        'RESOLVED': { bg: '#dcfce7', color: '#15803d', label: 'Resolved' },
        'CLOSED': { bg: '#f1f5f9', color: '#334155', label: 'Closed' },
        'REOPENED': { bg: '#fee2e2', color: '#b91c1c', label: 'Reopened' }
    };

    const priorityIcons = {
        'HIGH': '🔴',
        'MEDIUM': '🟡',
        'LOW': '🟢',
        'CRITICAL': '🔥'
    };

    const filteredBugs = bugs.filter(bug => {
        const matchesStatus = selectedStatus === 'All' || bug.status === selectedStatus;
        const matchesPriority = selectedPriority === 'All' || bug.priority === selectedPriority;
        const matchesProject = selectedProject === 'All' || (bug.projectId != null && String(bug.projectId) === String(selectedProject));
        return matchesStatus && matchesPriority && matchesProject;
    });

    return (
        <div className="fade-in relative">
            <div className="d-flex justify-between items-center mb-4">
                <div>
                    <div className="d-flex items-center gap-2">
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Issues</h2>
                        {isOffline && (
                            <span className="badge badge-warning" style={{ fontSize: '0.7rem', verticalAlign: 'middle' }}>
                                📡 Local Mode
                            </span>
                        )}
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }}>Track, manage, and resolve software bugs.</p>
                </div>
                <button className="btn btn-primary shadow-lg" onClick={() => setShowModal(true)}>
                    <span>⚡</span> Report Issue
                </button>
            </div>

            {/* Toolbar */}
            <div className="d-flex flex-wrap justify-between items-center mb-4 bg-white p-3 rounded shadow-sm border gap-3">
                <div className="d-flex flex-wrap gap-3 items-center">
                    <div className="search-wrapper" style={{ position: 'relative', width: '250px' }}>
                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                        <input type="text" placeholder="Search issues..." className="input-control" style={{ paddingLeft: '36px' }} />
                    </div>

                    <select className="input-control" style={{ width: '150px' }} value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
                        <option value="All">All Projects</option>
                        {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>

                    <select className="input-control" style={{ width: '150px' }} value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}>
                        <option value="All">All Statuses</option>
                        {Object.keys(statusStyles).map(s => <option key={s} value={s}>{statusStyles[s].label}</option>)}
                    </select>

                    <select className="input-control" style={{ width: '150px' }} value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)}>
                        <option value="All">All Priorities</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                    </select>
                </div>

                <div className="d-flex gap-2">
                    <button className="btn btn-outline" onClick={retrieveData}>🔄 Refresh</button>
                </div>
            </div>

            {/* Data Grid */}
            <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--border-color)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', maxHeight: '70vh', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 10 }}>
                        <tr>
                            <th className="th-cell">Issue Key</th>
                            <th className="th-cell">Project</th>
                            <th className="th-cell">Title</th>
                            <th className="th-cell">Status</th>
                            <th className="th-cell">Priority</th>
                            <th className="th-cell">Severity</th>
                            <th className="th-cell">Assignee</th>
                            <th className="th-cell" style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && bugs.length === 0 ? (
                            <tr><td colSpan="8" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading issues...</td></tr>
                        ) : filteredBugs.length === 0 ? (
                            <tr><td colSpan="8" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No issues found matching filters.</td></tr>
                        ) : filteredBugs.map((bug) => (
                            <tr key={bug.id} className="tr-hover">
                                <td className="td-cell text-secondary font-mono text-sm">
                                    {String(bug.id).length > 10 ? 'LOC-' + String(bug.id).slice(-4) : 'BUG-' + (1000 + bug.id)}
                                </td>
                                <td className="td-cell text-sm font-semibold text-primary">{bug.projectName || 'General'}</td>
                                <td className="td-cell font-medium" style={{ color: 'var(--text-primary)' }}>{bug.title}</td>
                                <td className="td-cell">
                                    <select
                                        className="status-badge-select"
                                        value={bug.status}
                                        onChange={(e) => handleUpdateStatus(bug.id, e.target.value)}
                                        style={{
                                            backgroundColor: statusStyles[bug.status]?.bg || '#f3f4f6',
                                            color: statusStyles[bug.status]?.color || '#4b5563',
                                            border: 'none',
                                            borderRadius: '6px',
                                            padding: '4px 12px',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            outline: 'none',
                                            appearance: 'none',
                                            textAlign: 'center'
                                        }}
                                    >
                                        {Object.keys(statusStyles).map(s => (
                                            <option key={s} value={s} style={{ background: 'white', color: '#1e293b' }}>
                                                {statusStyles[s].label}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                <td className="td-cell">
                                    <div className="d-flex items-center gap-2 text-sm">
                                        <span>{priorityIcons[bug.priority] || '⚪'}</span>
                                        <span style={{ textTransform: 'capitalize' }}>{bug.priority ? bug.priority.toLowerCase() : 'None'}</span>
                                    </div>
                                </td>
                                <td className="td-cell">
                                    <span style={{
                                        fontSize: '0.75rem', fontWeight: 600,
                                        color: bug.severity === 'CRITICAL' || bug.severity === 'HIGH' ? '#dc2626' : 'var(--text-secondary)',
                                        textTransform: 'uppercase'
                                    }}>
                                        {bug.severity}
                                    </span>
                                </td>
                                <td className="td-cell">
                                    <div className="d-flex items-center gap-2">
                                        <div className="avatar xs" style={{ background: '#818cf8', color: 'white' }}>
                                            {bug.assignee ? (typeof bug.assignee === 'string' && bug.assignee !== 'Unassigned' ? bug.assignee.charAt(0) : (bug.assignee.username ? bug.assignee.username.charAt(0).toUpperCase() : '?')) : '?'}
                                        </div>
                                        <select
                                            className="input-control text-sm"
                                            style={{
                                                border: 'none',
                                                background: 'transparent',
                                                padding: '0 4px',
                                                cursor: 'pointer',
                                                width: '140px',
                                                fontWeight: 500
                                            }}
                                            value={bug.assignee && bug.assignee.id ? bug.assignee.id : ''}
                                            onChange={(e) => handleAssigneeChange(bug.id, e.target.value)}
                                        >
                                            <option value="">Unassigned</option>
                                            {users.map(u => (
                                                <option key={u.id} value={u.id}>{u.username}</option>
                                            ))}
                                        </select>
                                    </div>
                                </td>
                                <td className="td-cell" style={{ textAlign: 'right' }}>
                                    <button className="icon-btn-sm" onClick={() => handleDeleteBug(bug.id)}>🗑️</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="p-3 bg-light border-t d-flex justify-between items-center text-sm text-secondary">
                    <span>Showing {filteredBugs.length} entries</span>
                </div>
            </div>

            {/* Create Issue Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in-up" style={{ maxWidth: '600px' }}>
                        <div className="d-flex justify-between items-center mb-4 border-b pb-3">
                            <h3 style={{ margin: 0, fontWeight: 700 }}>Report New Issue</h3>
                            <button onClick={() => setShowModal(false)} className="icon-btn" style={{ fontSize: '1.5rem' }}>&times;</button>
                        </div>
                        <BugForm
                            projects={projects}
                            users={users}
                            onSubmit={handleCreateBug}
                            onCancel={() => setShowModal(false)}
                        />
                    </div>
                </div>
            )}

            <style>{`
                .th-cell { padding: 0.875rem 1.5rem; text-align: left; font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
                .td-cell { padding: 1rem 1.5rem; border-bottom: 1px solid #f1f5f9; font-size: 0.9rem; }
                .tr-hover:hover { background-color: #f8fafc; }
                
                .font-mono { font-family: monospace; }
                .avatar.xs { width: 24px; height: 24px; font-size: 0.7rem; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
                
                .icon-btn-sm { background: none; border: none; cursor: pointer; opacity: 0.6; transition: opacity 0.2s; padding: 4px; }
                .icon-btn-sm:hover { opacity: 1; transform: scale(1.1); }
                
                .badge-warning { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }

                .status-badge-select:hover {
                    filter: brightness(0.95);
                    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
                }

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
            `}</style>
        </div>
    );
};

export default BugList;
