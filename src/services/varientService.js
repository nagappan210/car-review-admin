
import api from './api';

export const getVarients = async (page = 1, searchText = '') => {

    const response = await api.post('/admin/varient', {
        status: 1,
        page,
        search_text: searchText
    });

    return response.data;

};

export const addVarient = async (values) => {

    const response = await api.post('/admin/varient', {
        status: 2,
        ...values
    });

    return response.data;

};

export const updateVarient = async (id, values) => {

    const response = await api.post('/admin/varient', {
        status: 3,
        id,
        ...values
    });

    return response.data;

};

export const deleteVarient = async (id) => {

    const response = await api.post('/admin/varient', {
        status: 4,
        id
    });

    return response.data;

};

export const uploadVarientCSV = async (file) => {

    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/varient', formData);

    return response.data;

};
