require('dotenv').config();

const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');

const { notFound, errorHandler } = require('./middleware/errorHandler');
const config = require('./config/config');

const app = express();

// =====================
// MIDDLEWARE
// =====================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// =====================
// MONGODB
// =====================
mongoose.connect(config.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });

// =====================
// ROUTES
// =====================
app.get('/', (_, res) => res.status(200).send('Success'));

app.use('/api/user', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/common', require('./routes/common'));
app.use('/api/property', require('./routes/property'));
app.use('/api/email', require('./routes/email'));

// =====================
// ERRORS
// =====================
app.use(notFound);
app.use(errorHandler);

// =====================
app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`);
});
