
import api from './api';

export const getBrands = async ({
    page = 1,
    limit = 10,
    search_text = ''
} = {}) => {

    const response = await api.post('/admin/brand', {
        status: 1,
        page,
        limit,
        brand_name: search_text.trim()
    });

    return response.data;

};

export const addBrand = async (values, brandLogo = null) => {

    const formData = new FormData();

    formData.append('status', 2);
    formData.append('brand_name', values.brand_name.trim());
    formData.append('type', values.type);

    if (brandLogo) {
        formData.append('brand_logo', brandLogo);
    }

    const response = await api.post('/admin/brand', formData);

    return response.data;

};

export const updateBrand = async (id, values, brandLogo = null) => {

    const formData = new FormData();

    formData.append('status', 3);
    formData.append('id', id);
    formData.append('brand_name', values.brand_name.trim());
    formData.append('type', values.type);

    if (brandLogo) {
        formData.append('brand_logo', brandLogo);
    }

    const response = await api.post('/admin/brand', formData);

    return response.data;

};

export const deleteBrand = async (id) => {

    const formData = new FormData();

    formData.append('status', 4);
    formData.append('id', id);

    const response = await api.post('/admin/brand', formData);

    return response.data;

};

export const uploadBrandCSV = async (file) => {

    const formData = new FormData();

    formData.append('status', 5);
    formData.append('csv_file', file);

    const response = await api.post('/admin/brand', formData);

    return response.data;

};
