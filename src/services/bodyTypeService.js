
import api from './api';

export const getBodyTypes = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {

    const response = await api.post('/admin/body_type', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim()
    });

    return response.data;

};

export const addBodyType = async (values, image = null) => {

    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type', values.body_type.trim());

    if (image) {
        formData.append('icon', image);
    }

    const response = await api.post('/admin/body_type', formData);

    return response.data;

};

export const updateBodyType = async (id, values, image = null) => {

    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type', values.body_type.trim());

    if (image) {
        formData.append('icon', image);
    }

    const response = await api.post('/admin/body_type', formData);

    return response.data;

};

export const deleteBodyType = async (id) => {

    const response = await api.post('/admin/body_type', {
        status: 4,
        id
    });

    return response.data;

};

export const uploadBodyTypeCSV = async (file) => {

    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/body_type', formData);

    return response.data;

};
