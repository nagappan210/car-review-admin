
import api from './api';

export const getModels = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {

    const response = await api.post('/admin/model', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim()
    });

    return response.data;

};

export const addModel = async (values) => {

    const response = await api.post('/admin/model', {
        status: 2,
        ...values
    });

    return response.data;

};

export const updateModel = async (id, values) => {

    const response = await api.post('/admin/model', {
        status: 3,
        id,
        ...values
    });

    return response.data;

};

export const deleteModel = async (id) => {

    const response = await api.post('/admin/model', {
        status: 4,
        id
    });

    return response.data;

};

export const uploadModelCSV = async (file) => {

    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/model', formData);

    return response.data;

};
