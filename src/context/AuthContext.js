// frontend/src/context/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api'; 

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const = useState(localStorage.getItem('token') |

| null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const validateToken = async () => {
            if (token) {
                try {
                    // Axios setup to use JWT token for protected routes
                    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`; 
                    
                    const response = await axios.get(`${API_URL}/auth/validate`);
                    setUser(response.data.user);
                } catch (error) {
                    console.error('Token validation failed, logging out.');
                    logout(); // Token expired or invalid
                }
            }
            setLoading(false);
        };
        validateToken();
    }, [token]);


    const login = async (email, password) => {
        try {
            const response = await axios.post(`${API_URL}/auth/login`, { email, password });
            const newToken = response.data.token;
            localStorage.setItem('token', newToken);
            setToken(newToken);
            return true;
        } catch (error) {
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);