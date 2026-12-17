
import api from './api';

export const scrapeSwift360 = async (values) => {
    const response = await api.post('/scrap/scrapeSwift360', {
        url: values.url,
        model_id: values.model_id
    });

    return response.data;
};
