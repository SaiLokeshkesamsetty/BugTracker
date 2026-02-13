import React, { useState, useEffect } from 'react';
import BugService from '../services/bug.service';
import ProjectService from '../services/project.service';
import UserService from '../services/user.service';
import BugForm from '../components/BugForm';
import { useSearchParams } from 'react-router-dom';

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

    const retrieveData = async () => {
        setLoading(true);
        try {
            const results = await Promise.allSettled([
                BugService.getAllBugs(),
                ProjectService.getAllProjects(),
                UserService.getAllUsers()
            ]);

            const apiBugs = results[0].status === 'fulfilled' ? results[0].value.data : [];
            const apiProjects = results[1].status === 'fulfilled' ? results[1].value.data : [];
            const apiUsers = results[2].status === 'fulfilled' ? results[2].value.data : [];

            // If any critical API failed, mark as possibly offline
            if (results.some(r => r.status === 'rejected')) {
                setIsOffline(true);
            } else {
                setIsOffline(false);
            }

            // Local storage data
            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');

            // Merge Projects
            const mergedProjects = [...apiProjects];
            localProjects.forEach(lp => {
                if (!mergedProjects.some(p => p.name === lp.name)) {
                    mergedProjects.push(lp);
                }
            });

            // Merge Bugs
            const mergedBugs = [...apiBugs];
            localBugs.forEach(lb => {
                if (!mergedBugs.some(b => b.title === lb.title && b.description === lb.description)) {
                    mergedBugs.push(lb);
                }
            });

            setBugs(mergedBugs);
            setProjects(mergedProjects);
            setUsers(apiUsers);
        } catch (error) {
            console.error("Critical error in retrieveData:", error);
            setIsOffline(true);
            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');
            setBugs(localBugs);
            setProjects(localProjects);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBug = async (projectId, bugData) => {
        // 1. Create a "Local" version of the bug first for immediate persistence
        const targetProject = projects.find(p => String(p.id) === String(projectId));
        const newLocalBug = {
            ...bugData,
            id: Date.now(), // Temporary ID
            projectId: projectId,
            projectName: targetProject ? targetProject.name : 'Unknown',
            status: bugData.status || 'NEW',
            createdAt: new Date().toISOString()
        };

        // Save to LocalStorage
        const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
        localBugs.push(newLocalBug);
        localStorage.setItem('bugtracker_bugs', JSON.stringify(localBugs));

        // Optimistic UI update
        setBugs(prev => [...prev, newLocalBug]);
        setShowModal(false);

        try {
            // 2. Try to sync to Backend silently
            await BugService.createBug(projectId, bugData);
            // If success, we don't alert unless it's necessary. Maybe a toast later.
            console.log("Synced bug to backend");
            retrieveData(); // Refresh to get real ID
        } catch (error) {
            console.warn("Backend sync failed - issue remains local-only for now.", error);
            setIsOffline(true);
            // NO ALERT HERE - keep it smooth
        }
    };

    const handleUpdateStatus = async (bugId, newStatus) => {
        // 1. Update local state
        setBugs(prev => prev.map(b => b.id === bugId ? { ...b, status: newStatus } : b));

        // 2. Update LocalStorage
        const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
        const updatedLocalBugs = localBugs.map(b => String(b.id) === String(bugId) ? { ...b, status: newStatus } : b);
        localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedLocalBugs));

        // 3. Sync to Backend
        try {
            await BugService.updateBug(bugId, { status: newStatus });
            console.log("Status updated on backend");
        } catch (error) {
            console.warn("Backend status update failed, kept local change.", error);
            setIsOffline(true);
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
                                            {bug.assignee ? (typeof bug.assignee === 'string' ? bug.assignee.charAt(0) : (bug.assignee.username ? bug.assignee.username.charAt(0).toUpperCase() : '?')) : '?'}
                                        </div>
                                        <span className="text-sm">{bug.assignee ? (typeof bug.assignee === 'string' ? bug.assignee : (bug.assignee.username || 'User')) : 'Unassigned'}</span>
                                    </div>
                                </td>
                                <td className="td-cell" style={{ textAlign: 'right' }}>
                                    <button className="icon-btn-sm" onClick={() => {
                                        if (window.confirm("Delete this issue?")) {
                                            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
                                            const updated = localBugs.filter(lb => String(lb.id) !== String(bug.id));
                                            localStorage.setItem('bugtracker_bugs', JSON.stringify(updated));
                                            setBugs(prev => prev.filter(b => String(b.id) !== String(bug.id)));
                                            // Silently attempt API delete
                                            BugService.deleteBug(bug.id).catch(() => { });
                                        }
                                    }}>🗑️</button>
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
