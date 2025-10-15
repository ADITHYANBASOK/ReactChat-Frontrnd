import React, { createContext, useState, useContext, useEffect } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();
const BACKEND_URL = 'http://localhost:5000'; // ✅ Your backend URL

export const SocketProvider = ({ children }) => {
  const { token } = useAuth();
  const [socket, setSocket] = useState(null); // ✅ fixed missing declaration

  useEffect(() => {
    let newSocket;

    if (token) {
      // ✅ Connect socket when token is available
      newSocket = io(BACKEND_URL, {
        query: { token }, // Pass token for backend auth
        transports: ['websocket'], // optional: ensures faster connection
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket connected:', newSocket.id);
      });

      newSocket.on('connect_error', (err) => {
        console.error('❌ Socket Connection Error:', err.message);
      });

      setSocket(newSocket);
    }

    // ✅ Cleanup when token changes or component unmounts
    return () => {
      if (newSocket) {
        console.log('🔌 Closing socket connection');
        newSocket.disconnect();
      }
      setSocket(null);
    };
  }, [token]); // re-run when login/logout

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
