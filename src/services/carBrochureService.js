
import api from './api';

export const getCarBrochures = async ({
    page = 1,
    limit = 10,
    search_text = '',
    brand_id = '',
    body_type_id = '',
    model_id = ''
} = {}) => {
    const response = await api.post('/admin/car_brochure', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim(),
        brand_id,
        body_type_id,
        model_id
    });

    return response.data;
};

export const addCarBrochure = async (values, brochure) => {
    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_id', values.brand_id);
    formData.append('body_type_id', values.body_type_id);
    formData.append('model_id', values.model_id);
    formData.append('brochure', brochure);

    const response = await api.post('/admin/car_brochure', formData);

    return response.data;
};

export const updateCarBrochure = async (id, values, brochure) => {
    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);
    formData.append('brand_id', values.brand_id);
    formData.append('body_type_id', values.body_type_id);
    formData.append('model_id', values.model_id);

    if (brochure) {
        formData.append('brochure', brochure);
    }

    const response = await api.post('/admin/car_brochure', formData);

    return response.data;
};

export const deleteCarBrochure = async (id) => {
    const response = await api.post('/admin/car_brochure', {
        status: 4,
        id
    });

    return response.data;
};
