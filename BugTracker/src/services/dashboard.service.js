import api from './api';

const DASHBOARD_URL = '/dashboard';

const getGlobalMetrics = () => {
    return api.get(DASHBOARD_URL + '/metrics');
};

const getProjectMetrics = (projectId) => {
    return api.get(DASHBOARD_URL + '/project/' + projectId + '/metrics');
};

const DashboardService = {
    getGlobalMetrics,
    getProjectMetrics,
};

export default DashboardService;
