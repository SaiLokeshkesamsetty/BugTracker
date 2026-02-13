import api from './api';

const BUG_URL = '/bugs';

const getAllBugs = () => {
    return api.get(BUG_URL);
};

const getBugsByProject = (projectId) => {
    return api.get(BUG_URL + '/project/' + projectId);
};

const getBugById = (id) => {
    return api.get(BUG_URL + '/' + id);
};

const createBug = (projectId, data) => {
    return api.post(BUG_URL + '/project/' + projectId, data);
};

const updateBug = (id, data) => {
    return api.put(BUG_URL + '/' + id, data);
};

const deleteBug = (id) => {
    return api.delete(BUG_URL + '/' + id);
};

const BugService = {
    getAllBugs,
    getBugsByProject,
    getBugById,
    createBug,
    updateBug,
    deleteBug,
};

export default BugService;
