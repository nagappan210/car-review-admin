
import api from './api';

export const getOverviews = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {
    const response = await api.post('/admin/overview', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim()
    });

    return response.data;
};

export const addOverview = async (values, icon) => {
    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', values.body_type_id);
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', values.model_id);
    formData.append('model_name', values.model_name);
    formData.append('fileds', values.fileds.trim());
    formData.append('values', values.values.trim());

    if (icon) {
        formData.append('icon', icon);
    }

    const response = await api.post('/admin/overview', formData);
    return response.data;
};

export const updateOverview = async (id, values, icon = null) => {
    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);
    formData.append('brand_id', values.brand_id);
    formData.append('brand_name', values.brand_name);
    formData.append('body_type_id', values.body_type_id);
    formData.append('body_type_name', values.body_type_name);
    formData.append('model_id', values.model_id);
    formData.append('model_name', values.model_name);
    formData.append('fileds', values.fileds.trim());
    formData.append('values', values.values.trim());

    if (icon) {
        formData.append('icon', icon);
    }

    const response = await api.post('/admin/overview', formData);
    return response.data;
};

export const deleteOverview = async (id) => {
    const response = await api.post('/admin/overview', {
        status: 4,
        id
    });

    return response.data;
};

export const uploadOverviewCSV = async (file) => {
    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/overview', formData);
    return response.data;
};
