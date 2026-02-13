import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProjectService from '../services/project.service';
import BugService from '../services/bug.service';

const ProjectDetails = () => {
    const { id } = useParams();
    const [currentProject, setCurrentProject] = useState(null);
    const [bugs, setBugs] = useState([]);

    useEffect(() => {
        getProject(id);
        getBugs(id);
    }, [id]);

    const getProject = id => {
        try {
            const localProjects = JSON.parse(localStorage.getItem('bugtracker_projects') || '[]');
            const project = localProjects.find(p => String(p.id) === String(id));
            if (project) {
                setCurrentProject(project);
            } else {
                // Fallback or error
                console.warn("Project not found in local storage");
            }
        } catch (e) {
            console.error("Error loading project:", e);
        }
    };

    const getBugs = id => {
        try {
            const localBugs = JSON.parse(localStorage.getItem('bugtracker_bugs') || '[]');
            const projectBugs = localBugs.filter(b => String(b.projectId) === String(id));
            setBugs(projectBugs);
        } catch (e) {
            console.error("Error loading bugs:", e);
        }
    };

    if (!currentProject) return <div>Loading...</div>;

    return (
        <div className="container">
            <h3>Project Details</h3>
            <div>
                <label><strong>Name:</strong></label> {currentProject.name}
            </div>
            <div>
                <label><strong>Description:</strong></label> {currentProject.description}
            </div>
            <div>
                <label><strong>Status:</strong></label> {currentProject.status}
            </div>

            <h4 className="mt-4">Bugs</h4>
            <Link to={`/add-bug/${currentProject.id}`} className="btn btn-primary mb-2">
                Report Bug
            </Link>
            <table className="table">
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Severity</th>
                        <th>Assignee</th>
                    </tr>
                </thead>
                <tbody>
                    {bugs.map(bug => (
                        <tr key={bug.id}>
                            <td>{bug.title}</td>
                            <td>{bug.status}</td>
                            <td>{bug.priority}</td>
                            <td>{bug.severity}</td>
                            <td>{bug.assignee ? bug.assignee.username : 'Unassigned'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProjectDetails;
