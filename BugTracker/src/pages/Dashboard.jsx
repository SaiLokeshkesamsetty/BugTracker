import React, { useState, useEffect } from 'react';
import DashboardService from '../services/dashboard.service';
import BugService from '../services/bug.service';
import ProjectService from '../services/project.service';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area
} from 'recharts';

const Dashboard = () => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);
    const [recentBugs, setRecentBugs] = useState([]);

    useEffect(() => {
        retrieveMetrics();
    }, []);

    const retrieveMetrics = async () => {
        setLoading(true);
        try {
            // Priority 1: Fetch all data for unified calculation (ensures local-first is always synced)
            const [bugsRes, projRes] = await Promise.allSettled([
                BugService.getAllBugs(),
                ProjectService.getAllProjects()
            ]);

            const apiBugs = bugsRes.status === 'fulfilled' ? bugsRes.value.data : [];
            const apiProjects = projRes.status === 'fulfilled' ? projRes.value.data : [];

            if (bugsRes.status === 'rejected' || projRes.status === 'rejected') {
                setIsOffline(true);
            } else {
                setIsOffline(false);
            }

            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');

            // Merge Projects
            const allProjects = [...apiProjects];
            localProjects.forEach(lp => {
                if (!allProjects.some(p => p.name === lp.name)) allProjects.push(lp);
            });

            // Merge Bugs
            const allBugs = [...apiBugs];
            localBugs.forEach(lb => {
                if (!allBugs.some(b => b.title === lb.title && b.description === lb.description)) {
                    allBugs.push(lb);
                }
            });

            // Sort by date for recent list
            const sortedBugs = [...allBugs].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
            setRecentBugs(sortedBugs.slice(0, 5));

            // Calculate Trends (Last 7 Days)
            const trendData = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const count = allBugs.filter(b => {
                    const bDate = new Date(b.createdAt);
                    return bDate.toDateString() === d.toDateString();
                }).length;
                trendData.push({ name: dateStr, count });
            }

            // Calculate Detailed Metrics
            const calculated = {
                totalBugs: allBugs.length,
                openBugs: allBugs.filter(b => b.status === 'NEW' || b.status === 'REOPENED').length,
                inProgressBugs: allBugs.filter(b => b.status === 'IN_PROGRESS').length,
                resolvedBugs: allBugs.filter(b => b.status === 'RESOLVED').length,
                closedBugs: allBugs.filter(b => b.status === 'CLOSED').length,
                totalProjects: allProjects.length,
                bugsBySeverity: allBugs.reduce((acc, b) => {
                    const sev = b.severity || 'UNKNOWN';
                    acc[sev] = (acc[sev] || 0) + 1;
                    return acc;
                }, { MINOR: 0, MAJOR: 0, CRITICAL: 0 }),
                issueTrend: trendData
            };

            setMetrics(calculated);
        } catch (error) {
            console.error("Dashboard metric retrieval failed", error);
            setIsOffline(true);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="d-flex items-center justify-center" style={{ height: '400px' }}>
            <div className="spinner-border text-primary" role="status"></div>
            <span style={{ marginLeft: '12px', color: '#64748b', fontWeight: 500 }}>Analyzing Workspace...</span>
        </div>
    );

    if (!metrics) return (
        <div className="card text-center p-5">
            <h4 className="text-danger">Syncing Problem</h4>
            <p>Unable to calculate metrics.</p>
            <button className="btn btn-primary mt-3" onClick={retrieveMetrics}>Try Again</button>
        </div>
    );

    const severityData = Object.keys(metrics.bugsBySeverity).map(key => ({
        name: key, value: metrics.bugsBySeverity[key]
    }));

    const statusPieData = [
        { name: 'Open', value: metrics.openBugs },
        { name: 'Progress', value: metrics.inProgressBugs },
        { name: 'Resolved', value: metrics.resolvedBugs },
        { name: 'Closed', value: metrics.closedBugs }
    ].filter(d => d.value > 0);

    const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e'];

    return (
        <div className="dashboard-container fade-in">
            <div className="d-flex justify-between items-center mb-4">
                <div>
                    <div className="d-flex items-center gap-2">
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Dashboard</h2>
                        {isOffline && <span className="badge badge-warning">📡 Local Sync</span>}
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }}>Live operational awareness of your bug tracking ecosystem.</p>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline" onClick={retrieveMetrics}>🔄 Refresh</button>
                    <button className="btn btn-primary shadow-lg">Download Report</button>
                </div>
            </div>

            <div className="grid-cols-4 mb-4">
                <KpiCard title="Total Bugs" value={metrics.totalBugs} icon="🐞" color="primary" trend="Live" trendUp={true} />
                <KpiCard title="Open Issues" value={metrics.openBugs} icon="🔥" color="danger" trend="Active" trendUp={false} />
                <KpiCard title="Resolved" value={metrics.resolvedBugs + metrics.closedBugs} icon="✅" color="success" trend="+20%" trendUp={true} />
                <KpiCard title="Total Projects" value={metrics.totalProjects} icon="📁" color="warning" trend="Stable" trendUp={true} />
            </div>

            <div className="card mb-4">
                <h4 className="card-title mb-4">Issues Raised over Time (Last 7 Days)</h4>
                <div style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics.issueTrend} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                            <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="grid-cols-2 mb-4">
                <div className="card">
                    <h4 className="card-title mb-4">Status Distribution</h4>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusPieData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value"
                                >
                                    {COLORS.map((color, index) => <Cell key={index} fill={color} />)}
                                </Pie>
                                <Tooltip />
                                <Legend />
                                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                                    <tspan x="50%" dy="-0.2em" fontSize="24" fontWeight="bold">{metrics.totalBugs}</tspan>
                                    <tspan x="50%" dy="1.4em" fontSize="12" fill="#64748b">TOTAL</tspan>
                                </text>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <h4 className="card-title mb-4">Recent Issues Raised</h4>
                    <div className="list-group">
                        {recentBugs.length === 0 ? (
                            <div className="text-center p-4 text-secondary">No issues raised yet.</div>
                        ) : recentBugs.map(bug => (
                            <div key={bug.id} className="list-item d-flex justify-between items-center p-2 border-b">
                                <div>
                                    <div className="font-semibold" style={{ fontSize: '0.9rem' }}>{bug.title}</div>
                                    <div className="text-xs text-secondary">{bug.projectName} • {new Date(bug.createdAt).toLocaleDateString()}</div>
                                </div>
                                <span className={`badge badge-sm`} style={{
                                    background: bug.severity === 'CRITICAL' ? '#fee2e2' : '#f1f5f9',
                                    color: bug.severity === 'CRITICAL' ? '#dc2626' : '#64748b',
                                    fontSize: '0.65rem'
                                }}>
                                    {bug.severity}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                .grid-cols-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
                .grid-cols-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
                .card-title { font-size: 0.9rem; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; }
                .list-item:last-child { border-bottom: none; }
                @media (max-width: 1024px) { .grid-cols-4 { grid-template-columns: repeat(2, 1fr); } .grid-cols-2 { grid-template-columns: 1fr; } }
            `}</style>
        </div>
    );
};

const KpiCard = ({ title, value, icon, color, trend, trendUp }) => (
    <div className="card hover-lift">
        <div className="d-flex justify-between items-start">
            <div className={`icon-box bg-${color}-subtle text-${color}`}>{icon}</div>
            <div className={`badge ${trendUp ? 'badge-trend-up' : 'badge-trend-down'}`}>{trend}</div>
        </div>
        <div className="metric-value">{value}</div>
        <div className="metric-label">{title}</div>
        <style>{`
            .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
            .icon-box { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
            .bg-primary-subtle { background: #eef2ff; color: #6366f1; }
            .bg-danger-subtle { background: #fef2f2; color: #ef4444; }
            .bg-success-subtle { background: #ecfdf5; color: #10b981; }
            .bg-warning-subtle { background: #fffbeb; color: #f59e0b; }
            .metric-value { font-size: 1.75rem; font-weight: 800; color: #0f172a; margin-top: 0.5rem; }
            .metric-label { color: #64748b; font-size: 0.8rem; font-weight: 600; margin-top: 0.25rem; }
            .badge-trend-up { background: #ecfdf5; color: #059669; font-size: 0.6rem; padding: 2px 6px; font-weight: 700; }
            .badge-trend-down { background: #fee2e2; color: #dc2626; font-size: 0.6rem; padding: 2px 6px; font-weight: 700; }
        `}</style>
    </div>
);

export default Dashboard;
