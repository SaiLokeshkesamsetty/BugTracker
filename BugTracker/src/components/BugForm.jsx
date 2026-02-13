import React, { useState } from 'react';

const BugForm = ({ projects, users, onSubmit, onCancel }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [projectId, setProjectId] = useState('');
    const [priority, setPriority] = useState('MEDIUM');
    const [severity, setSeverity] = useState('MINOR');
    const [status, setStatus] = useState('NEW');
    const [assigneeId, setAssigneeId] = useState('');

    // Update projectId when projects load
    React.useEffect(() => {
        if (projects.length > 0 && !projectId) {
            setProjectId(projects[0].id);
        }
    }, [projects, projectId]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(projectId, {
            title,
            description,
            priority,
            severity,
            status,
            assignee: assigneeId ? { id: assigneeId } : null
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-3">
                <label className="block text-sm font-bold mb-1">Project <span className="text-danger">*</span></label>
                <select
                    className="input-control w-full"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    required
                >
                    <option value="" disabled>Select a project</option>
                    {projects.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </div>

            <div className="mb-3">
                <label className="block text-sm font-bold mb-1">Issue Title <span className="text-danger">*</span></label>
                <input
                    type="text"
                    className="input-control w-full"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Login page crash on Safari"
                    required
                />
            </div>

            <div className="mb-3">
                <label className="block text-sm font-bold mb-1">Description</label>
                <textarea
                    className="input-control w-full"
                    rows="4"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Steps to reproduce, expected result, etc."
                ></textarea>
            </div>

            <div className="row">
                <div className="col-md-6 mb-3">
                    <label className="block text-sm font-bold mb-1">Priority</label>
                    <select className="input-control w-full" value={priority} onChange={(e) => setPriority(e.target.value)}>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
                <div className="col-md-6 mb-3">
                    <label className="block text-sm font-bold mb-1">Severity</label>
                    <select className="input-control w-full" value={severity} onChange={(e) => setSeverity(e.target.value)}>
                        <option value="MINOR">Minor</option>
                        <option value="MAJOR">Major</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>
            </div>

            <div className="row">
                <div className="col-md-6 mb-3">
                    <label className="block text-sm font-bold mb-1">Status</label>
                    <select className="input-control w-full" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="NEW">New</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>
                <div className="col-md-6 mb-3">
                    <label className="block text-sm font-bold mb-1">Assignee</label>
                    <select className="input-control w-full" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                        <option value="">Unassigned</option>
                        {users.map(u => (
                            <option key={u.id} value={u.id}>{u.username}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="d-flex justify-end gap-2 mt-4">
                <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Issue</button>
            </div>
        </form>
    );
};

export default BugForm;
