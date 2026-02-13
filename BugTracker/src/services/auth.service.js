import api from './api';

const AUTH_URL = '/auth';

const register = (username, email, password, roles) => {
    return api.post(AUTH_URL + '/signup', {
        username,
        email,
        password,
        roles,
    });
};

const login = async (username, password) => {
    const response = await api.post(AUTH_URL + '/signin', {
        username,
        password,
    });

    if (response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
    }

    return response.data;
};

const logout = () => {
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

const AuthService = {
    register,
    login,
    logout,
    getCurrentUser,
};

export default AuthService;
