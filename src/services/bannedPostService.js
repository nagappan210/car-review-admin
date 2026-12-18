import api from './api';

export const getBannedPosts = async (data) => {
    const response = await api.post('/justify/get_baned_post', data);
    return response.data;
};

export const updateBannedPost = async (data) => {
    const response = await api.post('/justify/unbaned_post', data);
    return response.data;
};

export const getJustifyUserPost = async (data) => {
    const response = await api.post('/justify/getjustify_user_post', data);
    return response.data;
};