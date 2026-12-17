
import api from './api';

export const getVariants = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {
    const response = await api.post('/admin/varient', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim()
    });

    return response.data;
};

export const addVariant = async (values) => {
    const response = await api.post('/admin/varient', {
        status: 2,
        ...values
    });

    return response.data;
};

export const updateVariant = async (id, values) => {
    const response = await api.post('/admin/varient', {
        status: 3,
        id,
        ...values
    });

    return response.data;
};

export const deleteVariant = async (id) => {
    const response = await api.post('/admin/varient', {
        status: 4,
        id
    });

    return response.data;
};

export const uploadVariantCSV = async (file) => {
    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/varient', formData);

    return response.data;
};
