import api from "./api"

export const adminLogin = async (values) =>{
    const response = await api.post('/admin/login' , {
        email: values.email,
        password: values.password,
    });

    const result = response.data;

    if (result.result !== '1' || result.error === true) {
        throw new Error(result.message || 'Invalid email or password');
    }

    const token = result.data?.token

    if (!token) {
        throw new Error('JWT token not found in API response');
    }

    localStorage.setItem('car_review_token', token);

    return result;
};

export const adminLogout = () => {
    localStorage.removeItem('car_review_token');
};