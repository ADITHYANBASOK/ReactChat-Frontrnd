// frontend/src/context/SocketContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();
const BACKEND_URL = 'http://localhost:5000'; // Server URL

export const SocketProvider = ({ children }) => {
    const { token } = useAuth();
    const = useState(null);

    useEffect(() => {
        // Use token status to conditionally connect [1]
        if (token) {
            const newSocket = io(BACKEND_URL, { 
                query: { 
                    token: token // Pass the JWT token for server verification
                } 
            });
            
            newSocket.on('connect_error', (err) => {
                console.error('Socket Connection Error:', err.message);
            });

            setSocket(newSocket);
            
            // Clean up function: closes the socket on unmount or token change
            return () => newSocket.close(); 
        } else if (socket) {
            // Explicitly close if token is removed (logout)
            socket.close();
            setSocket(null);
        }
    }, [token]);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);