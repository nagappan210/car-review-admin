
import api from './api';

export const getModelImages = async (page = 1, search_text = '') => {
    const response = await api.post('/admin/model_image', {
        status: 1,
        page,
        limit: 10,
        search_text
    });

    return response.data;
};

export const addModelImage = async (values, files = []) => {
    const formData = new FormData();

    formData.append('status', '2');
    formData.append('brand_id', String(values.brand_id));
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', String(values.body_type_id));
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', String(values.model_id));
    formData.append('model_name', values.model_name);
    formData.append('color_code', values.color_code);

    files.forEach((file) => {
        if (file instanceof File) {
            formData.append('images', file, file.name);
        }
    });

    const response = await api.post('/admin/model_image', formData);

    return response.data;
};

export const updateModelImage = async (id, values, files = []) => {
    const formData = new FormData();

    formData.append('status', '3');
    formData.append('id', String(id));
    formData.append('brand_id', String(values.brand_id));
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', String(values.body_type_id));
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', String(values.model_id));
    formData.append('model_name', values.model_name);
    formData.append('color_code', values.color_code);

    files.forEach((file) => {
        if (file instanceof File) {
            formData.append('images', file, file.name);
        }
    });

    const response = await api.post('/admin/model_image', formData);

    return response.data;
};

export const deleteModelImage = async (id) => {
    const response = await api.post('/admin/model_image', {
        status: 4,
        id
    });

    return response.data;
};
