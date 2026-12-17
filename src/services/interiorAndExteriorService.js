
import api from './api';

export const getInteriorAndExteriors = async ({
    page = 1,
    limit = 10,
    search_text = '',
    type = '',
    brand_id = '',
    body_type_id = '',
    model_id = ''
} = {}) => {
    const response = await api.post('/admin/interior_and_exterior', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim(),
        type,
        brand_id,
        body_type_id,
        model_id
    });

    return response.data;
};

export const addInteriorAndExterior = async (values, image) => {
    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', values.body_type_id);
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', values.model_id);
    formData.append('model_name', values.model_name);
    formData.append('type', values.type);
    formData.append('components', values.components);
    formData.append('image_name', values.image_name);

    if (image) {
        formData.append('image', image);
    }

    const response = await api.post('/admin/interior_and_exterior', formData);

    return response.data;
};

export const updateInteriorAndExterior = async (id, values, image) => {
    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', values.body_type_id);
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', values.model_id);
    formData.append('model_name', values.model_name);
    formData.append('type', values.type);
    formData.append('components', values.components);
    formData.append('image_name', values.image_name);

    if (image) {
        formData.append('image', image);
    }

    const response = await api.post('/admin/interior_and_exterior', formData);

    return response.data;
};

export const deleteInteriorAndExterior = async (id) => {
    const response = await api.post('/admin/interior_and_exterior', {
        status: 4,
        id
    });

    return response.data;
};
