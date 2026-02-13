import React, { useState, useEffect } from 'react';

const Reports = () => {
    const [stats, setStats] = useState({
        totalProjects: 0,
        totalBugs: 0,
        openBugs: 0,
        resolvedBugs: 0,
        teamSize: 0,
        byStatus: {},
        byPriority: {},
        byAssignee: {},
        byProject: {}
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        retrieveData();
    }, []);

    const retrieveData = () => {
        setLoading(true);
        try {
            const projects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');
            const bugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const users = JSON.parse(localStorage.getItem('bugtracker_users') || '[]');

            const statusCount = {};
            const priorityCount = {};
            const assigneeCount = {};
            const projectCount = {};

            bugs.forEach(bug => {
                // Status mapping
                const status = bug.status || 'NEW';
                statusCount[status] = (statusCount[status] || 0) + 1;

                // Priority mapping
                const priority = bug.priority || 'MEDIUM';
                priorityCount[priority] = (priorityCount[priority] || 0) + 1;

                // Assignee mapping
                const assigneeName = bug.assignee?.username || 'Unassigned';
                assigneeCount[assigneeName] = (assigneeCount[assigneeName] || 0) + 1;

                // Project mapping
                const projectName = bug.projectName || 'Default';
                projectCount[projectName] = (projectCount[projectName] || 0) + 1;
            });

            setStats({
                totalProjects: projects.length,
                totalBugs: bugs.length,
                openBugs: bugs.filter(b => b.status !== 'RESOLVED' && b.status !== 'CLOSED').length,
                resolvedBugs: bugs.filter(b => b.status === 'RESOLVED' || b.status === 'CLOSED').length,
                teamSize: users.length,
                byStatus: statusCount,
                byPriority: priorityCount,
                byAssignee: assigneeCount,
                byProject: projectCount
            });
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const StatusBadge = ({ value, label }) => (
        <div className="report-item">
            <div className="d-flex justify-between items-center mb-1">
                <span className="text-secondary small">{label}</span>
                <span className="font-bold">{value}</span>
            </div>
            <div className="progress-bar">
                <div
                    className={`progress-fill ${label.toLowerCase().replace(' ', '-')}`}
                    style={{ width: `${(value / stats.totalBugs) * 100}%` }}
                ></div>
            </div>
        </div>
    );

    return (
        <div className="fade-in">
            <div className="mb-5">
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.75px' }}>Analytics Report</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Overall system status and team performance metrics.</p>
            </div>

            {/* Quick Stats */}
            <div className="stats-row mb-5">
                <div className="card report-stat-card border-l-primary">
                    <div className="stat-icon">📁</div>
                    <div>
                        <div className="stat-label">Total Projects</div>
                        <div className="stat-value">{stats.totalProjects}</div>
                    </div>
                </div>
                <div className="card report-stat-card border-l-danger">
                    <div className="stat-icon text-danger">🐞</div>
                    <div>
                        <div className="stat-label">Open Issues</div>
                        <div className="stat-value">{stats.openBugs}</div>
                    </div>
                </div>
                <div className="card report-stat-card border-l-success">
                    <div className="stat-icon text-success">✅</div>
                    <div>
                        <div className="stat-label">Resolved</div>
                        <div className="stat-value">{stats.resolvedBugs}</div>
                    </div>
                </div>
                <div className="card report-stat-card border-l-info">
                    <div className="stat-icon text-primary">👥</div>
                    <div>
                        <div className="stat-label">Team Members</div>
                        <div className="stat-value">{stats.teamSize}</div>
                    </div>
                </div>
            </div>

            <div className="report-grid-container">
                {/* Row 1 */}
                <div className="report-card card flex-col">
                    <h3 className="card-title mb-4">Issues by Status</h3>
                    <div className="report-list">
                        <StatusBadge label="New" value={stats.byStatus['NEW'] || 0} />
                        <StatusBadge label="In Progress" value={stats.byStatus['IN_PROGRESS'] || 0} />
                        <StatusBadge label="Resolved" value={stats.byStatus['RESOLVED'] || 0} />
                        <StatusBadge label="Closed" value={stats.byStatus['CLOSED'] || 0} />
                    </div>
                </div>

                <div className="report-card card flex-col">
                    <h3 className="card-title mb-4">Issues by Priority</h3>
                    <div className="report-list">
                        <StatusBadge label="Critical" value={stats.byPriority['CRITICAL'] || 0} />
                        <StatusBadge label="High" value={stats.byPriority['HIGH'] || 0} />
                        <StatusBadge label="Medium" value={stats.byPriority['MEDIUM'] || 0} />
                        <StatusBadge label="Low" value={stats.byPriority['LOW'] || 0} />
                    </div>
                </div>

                {/* Row 2 */}
                <div className="report-card card flex-col">
                    <h3 className="card-title mb-4">Team Load</h3>
                    <div className="report-list overflow-hidden">
                        {Object.entries(stats.byAssignee).length === 0 ? (
                            <div className="text-center text-secondary small p-5 opacity-50">No assignments yet</div>
                        ) : (
                            <div className="scroll-area">
                                {Object.entries(stats.byAssignee).map(([name, count]) => (
                                    <div key={name} className="list-item">
                                        <div className="d-flex items-center gap-3">
                                            <div className="avatar sm" style={{ background: `linear-gradient(135deg, #6366f1 0%, #a855f7 100%)` }}>
                                                {name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="font-semibold text-truncate" style={{ maxWidth: '120px' }}>{name}</span>
                                        </div>
                                        <span className="badge badge-indigo">{count} Issues</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="report-card card flex-col">
                    <h3 className="card-title mb-4">Project Health</h3>
                    <div className="report-list overflow-hidden">
                        {Object.entries(stats.byProject).length === 0 ? (
                            <div className="text-center text-secondary small p-5 opacity-50">No projects reported</div>
                        ) : (
                            <div className="scroll-area">
                                {Object.entries(stats.byProject).map(([name, count]) => (
                                    <div key={name} className="list-item">
                                        <span className="font-semibold text-truncate" title={name}>{name}</span>
                                        <span className={`badge ${count > 5 ? 'badge-danger' : 'badge-primary'}`}>
                                            {count} Bugs
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; }
                .report-stat-card { display: flex; align-items: center; padding: 1.5rem; gap: 1.25rem; transition: transform 0.2s; }
                .report-stat-card:hover { transform: translateY(-3px); }
                
                .border-l-primary { border-left: 5px solid #6366f1; }
                .border-l-danger { border-left: 5px solid #ef4444; }
                .border-l-success { border-left: 5px solid #10b981; }
                .border-l-info { border-left: 5px solid #3b82f6; }

                .stat-icon { font-size: 1.5rem; width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; background: #f8fafc; border-radius: 12px; }
                .stat-label { font-size: 0.85rem; color: var(--text-secondary); font-weight: 600; }
                .stat-value { font-size: 1.5rem; font-weight: 800; color: var(--text-primary); line-height: 1; }
                
                .report-grid-container { 
                    display: grid; 
                    grid-template-columns: repeat(2, 1fr); 
                    gap: 1.5rem; 
                    align-items: stretch;
                }
                
                @media (max-width: 992px) {
                    .report-grid-container { grid-template-columns: repeat(2, 1fr); }
                }
                
                @media (max-width: 768px) {
                    .report-grid-container { grid-template-columns: 1fr; }
                    .stats-row { grid-template-columns: 1fr 1fr; }
                }

                @media (max-width: 480px) {
                    .stats-row { grid-template-columns: 1fr; }
                    .report-grid-container { gap: 1rem; }
                }

                .report-card { padding: 1.5rem !important; height: 100%; min-height: 350px; display: flex; flex-direction: column; }
                .card-title { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px; margin-bottom: 1.5rem; flex-shrink: 0; }
                .card-title::before { content: ''; display: block; width: 3px; height: 18px; background: var(--primary-color); border-radius: 2px; }
                
                .report-list { display: flex; flex-direction: column; gap: 1.25rem; flex-grow: 1; }
                .report-item { width: 100%; display: block; }
                
                .progress-bar { height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; margin-top: 6px; width: 100%; }
                .progress-fill { height: 100%; border-radius: 4px; transition: width 0.8s ease-in-out; }
                
                .new { background: #6366f1; }
                .in-progress { background: #f59e0b; }
                .resolved { background: #10b981; }
                .closed { background: #94a3b8; }
                
                .critical { background: #ef4444; }
                .high { background: #f97316; }
                .medium { background: #3b82f6; }
                .low { background: #10b981; }

                .scroll-area { max-height: 250px; overflow-y: auto; padding-right: 4px; }
                .scroll-area::-webkit-scrollbar { width: 4px; }
                .scroll-area::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 4px; }

                .list-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; background: #f8fafc; border-radius: 12px; margin-bottom: 8px; border: 1px solid transparent; width: 100%; }
                
                .font-semibold { font-weight: 600; color: var(--text-primary); font-size: 0.95rem; }
                .badge-indigo { background: #e0e7ff; color: #4338ca; font-size: 0.75rem; padding: 4px 10px; border-radius: 8px; }
                .text-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
                
                .flex-col { display: flex; flex-direction: column; }
                .flex-grow { flex-grow: 1; }
                .overflow-hidden { overflow: hidden; }

                /* Helper classes since index.css might be missing them */
                .d-flex { display: flex; }
                .flex-column { flex-direction: column; }
                .justify-between { justify-content: space-between; }
                .items-center { align-items: center; }
                .gap-2 { gap: 0.5rem; }
                .gap-3 { gap: 0.75rem; }
                .gap-4 { gap: 1rem; }
            `}</style>
        </div>
    );
};

export default Reports;
