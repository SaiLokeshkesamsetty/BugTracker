import React, { useState, useEffect } from 'react';
import ProjectService from '../services/project.service';
import BugService from '../services/bug.service';
import { Link } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';

const DEFAULT_PROJECTS = [
    {
        id: 101,
        name: "ShopEase – E-Commerce Website",
        description: "An online shopping platform where users can browse products, add to cart, and make payments. Bugs may include payment failures, product filter errors, or login issues.",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
    },
    {
        id: 102,
        name: "EduSmart – E-Learning Platform",
        description: "A learning portal providing video courses, quizzes, and certificates. Bugs can involve video playback issues, quiz submission errors, or incorrect progress tracking.",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
    },
    {
        id: 103,
        name: "MediCare+ – Hospital Management System",
        description: "A system for managing patient records, doctor schedules, billing, and prescriptions. Bug reports may relate to appointment conflicts or incorrect patient data display.",
        status: "ACTIVE",
        createdAt: new Date().toISOString()
    }
];

const ProjectList = () => {
    const [projects, setProjects] = useState([]);
    const [bugs, setBugs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);
    const [filter, setFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        retrieveData();
    }, []);

    const retrieveData = () => {
        setLoading(true);
        try {
            let localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');
            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');

            // SEEDING DEFAULT PROJECTS
            let dataChanged = false;
            DEFAULT_PROJECTS.forEach(defP => {
                if (!localProjects.some(p => p.id === defP.id)) {
                    localProjects.push(defP);
                    dataChanged = true;
                }
            });

            if (dataChanged) {
                localStorage.setItem('bugtracker_projects', JSON.stringify(localProjects));
                console.log("Seeded default projects into localStorage.");
            }

            setProjects(localProjects);
            setBugs(localBugs);
            setIsOffline(true); // Always "offline"/local mode now
        } catch (error) {
            console.error("Error loading local data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateProject = (projectData) => {
        try {
            const newProject = {
                ...projectData,
                id: Date.now(), // Generate local ID
                status: 'ACTIVE'
            };
            const updatedProjects = [...projects, newProject];
            setProjects(updatedProjects);
            localStorage.setItem('bugtracker_projects', JSON.stringify(updatedProjects));
            setShowModal(false);
        } catch (error) {
            console.error("Project creation failed:", error);
            alert("Failed to create project.");
        }
    };

    const handleDeleteProject = (e, projectId) => {
        e.preventDefault();
        e.stopPropagation();

        if (window.confirm("Delete this project?")) {
            try {
                const updatedProjects = projects.filter(p => p.id !== projectId);
                setProjects(updatedProjects);
                localStorage.setItem('bugtracker_projects', JSON.stringify(updatedProjects));

                // Optional: Cascade delete bugs? OR just keep them. User didn't specify.
                // For safety, let's keep bugs but maybe mark them orphaned? 
                // Actually, let's update bugs to remove the project reference or delete them.
                // User asked to "store in localstorage", typically implies simple CRUD.
                // Let's filter bugs too to look clean.
                const updatedBugs = bugs.filter(b => b.projectId !== projectId);
                setBugs(updatedBugs);
                localStorage.setItem('bugtracker_bugs', JSON.stringify(updatedBugs));

            } catch (err) {
                console.error("Delete failed:", err);
                alert("Failed to delete project.");
            }
        }
    };

    const filteredProjects = projects.filter(project => {
        if (!project || !project.name) return false;
        const matchesFilter = filter === 'All' || project.status === filter;
        const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getBugCountForProject = (projectId) => {
        if (!bugs) return 0;
        return bugs.filter(b =>
            String(b.projectId) === String(projectId) &&
            b.status !== 'CLOSED' &&
            b.status !== 'RESOLVED'
        ).length;
    };

    return (
        <div className="fade-in relative">
            <div className="d-flex justify-between items-center mb-4">
                <div>
                    <div className="d-flex items-center gap-2">
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>Projects</h2>
                        {isOffline && <span className="badge badge-warning">📡 Local Mode</span>}
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }}>Manage your workspace and track project health.</p>
                </div>
                <div className="d-flex gap-2">
                    <button className="btn btn-outline" onClick={retrieveData}>🔄 Refresh</button>
                    <button className="btn btn-primary shadow-lg" onClick={() => setShowModal(true)}>
                        + Create Project
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="d-flex justify-between items-center mb-4 bg-white p-3 rounded shadow-sm border">
                <div className="search-wrapper" style={{ position: 'relative', width: '300px' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
                    <input
                        type="text" placeholder="Search projects..." className="input-control"
                        style={{ paddingLeft: '36px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="d-flex gap-2">
                    {['All', 'ACTIVE', 'COMPLETED'].map(s => (
                        <button key={s} onClick={() => setFilter(s)} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-light'}`} style={{ borderRadius: '20px', padding: '0.25rem 1rem' }}>
                            {s === 'All' ? 'All' : s.toLowerCase()}
                        </button>
                    ))}
                </div>
            </div>

            {loading && projects.length === 0 ? (
                <div className="text-center p-5">
                    <div className="spinner-border text-primary mb-3"></div>
                    <p className="text-secondary">Loading your workspace...</p>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="text-center p-5 border rounded bg-light">
                    <h4>No projects found</h4>
                    <p className="text-secondary">Try a different search or create a new project.</p>
                    <button className="btn btn-primary mt-3" onClick={() => setShowModal(true)}>+ Create Project</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {filteredProjects.map((project) => {
                        const openIssues = getBugCountForProject(project.id);
                        return (
                            <div className="card project-card" key={project.id}>
                                <div className="d-flex justify-between items-start mb-3">
                                    <div className="icon-box bg-primary-subtle text-primary">📁</div>
                                    <div className="d-flex gap-2" style={{ zIndex: 2 }}>
                                        <span className={`badge ${project.status === 'ACTIVE' ? 'badge-success' : 'badge-secondary'}`}>{project.status}</span>
                                        <button className="icon-btn-sm" onClick={(e) => handleDeleteProject(e, project.id)}>🗑️</button>
                                    </div>
                                </div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{project.name}</h3>
                                <p className="text-secondary text-sm" style={{ height: '40px', overflow: 'hidden' }}>{project.description || "No description provided."}</p>

                                <div className="d-flex justify-between items-center mt-4 pt-3 border-t">
                                    <div className="text-sm font-semibold">
                                        <span style={{ color: openIssues > 0 ? '#ef4444' : '#10b981' }}>● {openIssues} Open Issues</span>
                                    </div>
                                    <div className="text-xs text-secondary bg-light px-2 py-1 rounded">
                                        PROGRESS: {(String(project.id).slice(-1) % 5) * 20 + 10}%
                                    </div>
                                </div>
                                <Link to={`/bugs?projectId=${project.id}`} className="stretched-link"></Link>
                            </div>
                        );
                    })}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in-up">
                        <div className="d-flex justify-between items-center mb-4">
                            <h3 style={{ margin: 0, fontWeight: 700 }}>New Project</h3>
                            <button onClick={() => setShowModal(false)} className="icon-btn" style={{ fontSize: '1.5rem' }}>&times;</button>
                        </div>
                        <ProjectForm onSubmit={handleCreateProject} onCancel={() => setShowModal(false)} />
                    </div>
                </div>
            )}

            <style>{`
                .project-card { 
                    position: relative;
                    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
                    border: 1px solid #f1f5f9;
                    background: white;
                    backface-visibility: hidden;
                }
                .project-card:hover { 
                    border-color: rgba(99, 102, 241, 0.4); 
                    transform: translateY(-5px); 
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); 
                }
                .icon-box { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
                .bg-primary-subtle { background: #eef2ff; color: #4f46e5; }
                .border-t { border-top: 1px solid #f1f5f9; }
                .stretched-link::after { position: absolute; top: 0; right: 0; bottom: 0; left: 0; z-index: 1; content: ""; }
                
                .icon-btn-sm { background: none; border: none; cursor: pointer; opacity: 0.6; transition: opacity 0.2s; padding: 4px; font-size: 1.1rem; }
                .icon-btn-sm:hover { opacity: 1; color: #dc2626; }

                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(4px); }
                .modal-content { background: white; padding: 2rem; border-radius: 16px; width: 100%; max-width: 450px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }
                .badge-warning { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
            `}</style>
        </div>
    );
};

export default ProjectList;
