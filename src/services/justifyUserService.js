
import api from './api';

export const getJustifyUsers = async (page = 1, search_text = '') => {
    const response = await api.post('/admin/getjustify_users', {
        page,
        limit: 10,
        search_text
    });

    return response.data;
};

export const getJustifyUser = async (user_id) => {
    const response = await api.post('/justify/getjustify_user', {
        user_id
    });

    return response.data;
};

export const getJustifyUserPost = async (user_id, user_post_id) => {
    const response = await api.post('/justify/getjustify_user_post', {
        user_id,
        user_post_id
    });

    return response.data;
};

export const unbanedUser = async (user_id, status) => {
    const response = await api.post('/justify/unbaned_user', {
        user_id,
        status
    });

    return response.data;
};
