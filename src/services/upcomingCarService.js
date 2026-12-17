
import api from './api';

export const getUpcomingCars = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {
    const response = await api.post('/admin/upcoming_cars', {
        status: 1,
        page,
        limit,
        search_text: search_text.trim()
    });

    return response.data;
};

export const addUpcomingCar = async (values, images = []) => {
    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_name', values.brand_name);
    formData.append('model_name', values.model_name);
    formData.append('upcoming_date', values.upcoming_date || '');

    images.forEach((image) => {
        formData.append('images', image);
    });

    const response = await api.post('/admin/upcoming_cars', formData);

    return response.data;
};

export const updateUpcomingCar = async (id, values, images = []) => {
    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);

    if (values.brand_name !== undefined) {
        formData.append('brand_name', values.brand_name);
    }

    if (values.model_name !== undefined) {
        formData.append('model_name', values.model_name);
    }

    if (values.upcoming_date !== undefined) {
        formData.append('upcoming_date', values.upcoming_date || '');
    }

    images.forEach((image) => {
        formData.append('images', image);
    });

    const response = await api.post('/admin/upcoming_cars', formData);

    return response.data;
};

export const deleteUpcomingCar = async (id) => {
    const response = await api.post('/admin/upcoming_cars', {
        status: 4,
        id
    });

    return response.data;
};

export const uploadUpcomingCarsCSV = async (file) => {
    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/upcoming_cars', formData);

    return response.data;
};
