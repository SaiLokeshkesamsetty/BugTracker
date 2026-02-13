import React, { useState } from 'react';

const ProjectForm = ({ onSubmit, onCancel }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState('ACTIVE');
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, status, startDate });
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-4">
                <label className="d-block text-sm font-bold mb-2">Project Name</label>
                <input
                    type="text"
                    className="input-control w-100"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Website Redesign"
                />
            </div>

            <div className="mb-4">
                <label className="d-block text-sm font-bold mb-2">Description</label>
                <textarea
                    className="input-control w-100"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows="3"
                    placeholder="Briefly describe the project goals..."
                ></textarea>
            </div>

            <div className="mb-4">
                <label className="d-block text-sm font-bold mb-2">Start Date</label>
                <input
                    type="date"
                    className="input-control w-100"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                />
            </div>

            <div className="mb-6">
                <label className="d-block text-sm font-bold mb-2">Status</label>
                <select
                    className="input-control w-100"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ARCHIVED">Archived</option>
                </select>
            </div>

            <div className="d-flex justify-end gap-2">
                <button type="button" className="btn btn-light" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    Create Project
                </button>
            </div>
        </form>
    );
};

export default ProjectForm;
