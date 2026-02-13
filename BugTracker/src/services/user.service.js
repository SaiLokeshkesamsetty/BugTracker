import api from './api';

const USER_URL = '/users';

const getAllUsers = () => {
    return api.get(USER_URL);
};

const getUserById = (id) => {
    return api.get(USER_URL + '/' + id);
};

const updateUser = (id, data) => {
    return api.put(USER_URL + '/' + id, data);
};

const deleteUser = (id) => {
    return api.delete(USER_URL + '/' + id);
};

const assignRoles = (id, roles) => {
    return api.put(USER_URL + '/' + id + '/roles', roles);
}

const UserService = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    assignRoles
};

export default UserService;
