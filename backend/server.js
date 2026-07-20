// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const uploadRoutes = require('./routes/uploadRoute');
const testsRoutes = require('./routes/testsRoute');
const profileRoutes = require('./routes/profileRoute');
const authRoutes = require('./routes/authRoute');
const authMiddleware = require('./middleware/authMiddleware');
const resetRoutes = require('./routes/resetRoute');
const storageRoutes = require('./routes/storageRoute');
const dashboardRoutes = require('./routes/dashboardRoute');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '50mb' })); // Increase for large requests
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/profile', authMiddleware, profileRoutes);
app.use('/api/uploads', authMiddleware, uploadRoutes);
app.use('/api/tests', authMiddleware, testsRoutes);
app.use('/api/reset', authMiddleware, resetRoutes);
app.use('/api/storage', authMiddleware, storageRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));