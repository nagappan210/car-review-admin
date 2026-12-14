
import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(
        () => localStorage.getItem('car_review_token')
    );

    const login = (newToken) => {
        localStorage.setItem('car_review_token', newToken);
        setToken(newToken);
    };

    const logout = () => {
        localStorage.removeItem('car_review_token');
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
