
import api from './api';

export const getUserReels = async (status, page = 1, search_text = '') => {
    const response = await api.post('/admin/user_reels', {
        status,
        page,
        search_text
    });

    return response.data;
};

export const updateUserReelStatus = async (id, status) => {
    const response = await api.post('/admin/user_reels_status', {
        id,
        status
    });

    return response.data;
};
