import { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import axios from 'axios';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    if (user) {
      const fetchNotifications = async () => {
        try {
          const { data } = await axios.get('/notifications');
          setNotifications(data);
        } catch (error) {
          console.error(error);
        }
      };
      fetchNotifications();

      const newSocket = io('https://sharespace-backend-7cny.onrender.com');
      setSocket(newSocket);

      // Join a personal room to receive direct notifications
      newSocket.emit('join_room', user._id);

      newSocket.on('receive_notification', (notification) => {
        setNotifications((prev) => [notification, ...prev]);
      });

      return () => newSocket.close();
    } else {
      setNotifications([]);
      setSocket(null);
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, notifications, setNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};
