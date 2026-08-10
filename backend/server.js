const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dns = require('dns');

// Use Google/Cloudflare DNS for reliable SRV record resolution on Windows
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config({ path: path.join(__dirname, '.env') });

const Reservation = require('./models/Reservation');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files from parent folder
const frontendPath = path.join(__dirname, '../');
app.use(express.static(frontendPath));

// MongoDB Atlas Connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI || MONGODB_URI.includes('YOUR_USERNAME')) {
  console.warn('⚠️  MONGODB_URI is not configured in backend/.env file!');
  console.warn('👉 Please update backend/.env with your MongoDB Atlas connection string.');
} else {
  mongoose
    .connect(MONGODB_URI, {
      ssl: true,
      tlsAllowInvalidCertificates: true
    })
    .then(() => {
      console.log('✅ Successfully connected to MongoDB Atlas!');
    })
    .catch((err) => {
      console.error('❌ MongoDB Atlas connection error:', err.message);
    });
}

// API Routes

// Health Check API
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = { 0: 'Disconnected', 1: 'Connected', 2: 'Connecting', 3: 'Disconnecting' };
  res.json({
    status: 'ok',
    database: states[dbState] || 'Unknown',
    connected: dbState === 1
  });
});

// Create Reservation (Save Data to MongoDB Atlas)
app.post('/api/reservations', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Please check your MongoDB Atlas connection.'
      });
    }

    const { name, phone, date, time, guests, specialRequest } = req.body;

    if (!name || !phone || !date || !time || !guests) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (Name, Phone, Date, Time, Guests).'
      });
    }

    const newReservation = new Reservation({
      name,
      phone,
      date,
      time,
      guests: Number(guests),
      specialRequest: specialRequest || ''
    });

    const savedReservation = await newReservation.save();

    res.status(201).json({
      success: true,
      message: 'Table reserved successfully and saved to MongoDB Atlas!',
      data: savedReservation
    });
  } catch (error) {
    console.error('Error saving reservation:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to save reservation to database.'
    });
  }
});

// Get All Reservations (For Admin View)
app.get('/api/reservations', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected.',
        data: []
      });
    }

    const reservations = await Reservation.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations from database.',
      error: error.message
    });
  }
});

// Delete a Reservation
app.delete('/api/reservations/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database not connected.'
      });
    }

    const { id } = req.params;
    const deleted = await Reservation.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reservation deleted successfully.'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete reservation.',
      error: error.message
    });
  }
});

// Fallback route to serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📌 API Endpoint: http://localhost:${PORT}/api/reservations\n`);
});
