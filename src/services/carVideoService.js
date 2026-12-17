
import api from './api';

export const getCarVideos = async (page = 1, search_text = '') => {
    const response = await api.post('/admin/car_video', {
        status: 1,
        page,
        limit: 10,
        search_text
    });

    return response.data;
};

export const addCarVideo = async (values) => {
    const response = await api.post('/admin/car_video', {
        status: 2,
        brand_id: values.brand_id,
        brand_name: values.brand_name,
        body_type_id: values.body_type_id,
        body_type_name: values.body_type_name,
        model_id: values.model_id,
        model_name: values.model_name,
        video_url: values.video_url
    });

    return response.data;
};

export const updateCarVideo = async (id, values) => {
    const response = await api.post('/admin/car_video', {
        status: 3,
        id,
        brand_id: values.brand_id,
        brand_name: values.brand_name,
        body_type_id: values.body_type_id,
        body_type_name: values.body_type_name,
        model_id: values.model_id,
        model_name: values.model_name,
        video_url: values.video_url
    });

    return response.data;
};

export const deleteCarVideo = async (id) => {
    const response = await api.post('/admin/car_video', {
        status: 4,
        id
    });

    return response.data;
};

export const uploadCarVideoCSV = async (file) => {
    const formData = new FormData();

    formData.append('status', '5');
    formData.append('csv_file', file);

    const response = await api.post('/admin/car_video', formData);

    return response.data;
};
