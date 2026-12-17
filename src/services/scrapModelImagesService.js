
import api from './api';

export const getScrapModelImages = async (page = 1, search_text = '') => {
    const response = await api.post('/scrap/scrap_model_images', {
        status: 1,
        page,
        search_text
    });

    return response.data;
};

export const deleteScrapModelImages = async (model_id) => {
    const response = await api.post('/scrap/scrap_model_images', {
        status: 2,
        model_id
    });

    return response.data;
};
