import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import userRoutes from './routes/userRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import bidRoutes from './routes/bidRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import configRoutes from './routes/configRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import path from 'path';
import Message from './models/Message.js';
import Notification from './models/Notification.js';
import Bid from './models/Bid.js';

dotenv.config();

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Inject socket.io into request object for controllers to use
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/user', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/config', configRoutes);
app.use('/api/admin', adminRoutes);

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send('ShareSpace Lite API is running...');
});

// Socket.io for Real-time features (Chat & Notifications)
io.on('connection', (socket) => {
  console.log('User connected via Socket.io:', socket.id);

  socket.on('join_room', (room) => {
    socket.join(room);
  });

  socket.on('send_message', async (data) => {
    try {
      const msg = new Message(data);
      await msg.save();
      
      const notification = new Notification({
        userId: data.receiverId,
        type: 'message',
        content: 'New message received',
        relatedItemId: data.itemId
      });
      await notification.save();

      io.to(data.room).emit('receive_message', data);
      io.to(data.receiverId).emit('receive_notification', notification);
    } catch (error) {
      console.error(error);
    }
  });

  socket.on('place_bid', async (data) => {
    try {
      const bid = new Bid(data);
      await bid.save();
      
      io.to(data.itemId).emit('receive_bid', data);
      
      // We could ideally notify the seller
      const notification = new Notification({
        userId: data.sellerId,
        type: 'bid',
        content: `New bid placed on your item for $${data.amount}`,
        relatedItemId: data.itemId
      });
      await notification.save();
      io.to(data.sellerId).emit('receive_notification', notification);
      
    } catch (error) {
      console.error(error);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
