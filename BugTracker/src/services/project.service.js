import api from './api';

const PROJECT_URL = '/projects';

const getAllProjects = () => {
    return api.get(PROJECT_URL);
};

const getProjectById = (id) => {
    return api.get(PROJECT_URL + '/' + id);
};

const createProject = (data) => {
    return api.post(PROJECT_URL, data);
};

const updateProject = (id, data) => {
    return api.put(PROJECT_URL + '/' + id, data);
};

const deleteProject = (id) => {
    return api.delete(PROJECT_URL + '/' + id);
};

const addUserToProject = (projectId, userId) => {
    return api.post(PROJECT_URL + '/' + projectId + '/users/' + userId);
};

const ProjectService = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addUserToProject,
};

export default ProjectService;
