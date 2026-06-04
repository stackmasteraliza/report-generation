import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_URL}/users`;

// Get auth header helper
const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const getUsers = async (params) => {
    const response = await axios.get(API_URL, {
        params,
        ...getAuthHeader(),
    });
    return response.data;
};

export const getUserStats = async () => {
    const response = await axios.get(`${API_URL}/stats`, getAuthHeader());
    return response.data;
};

export const getUser = async (id) => {
    const response = await axios.get(`${API_URL}/${id}`, getAuthHeader());
    return response.data;
};

export const createUser = async (userData) => {
    const response = await axios.post(API_URL, userData, getAuthHeader());
    return response.data;
};

export const updateUser = async (id, userData) => {
    const response = await axios.patch(`${API_URL}/${id}`, userData, getAuthHeader());
    return response.data;
};

export const deleteUser = async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`, getAuthHeader());
    return response.data;
};
