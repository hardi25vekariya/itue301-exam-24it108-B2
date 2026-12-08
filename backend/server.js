require('dotenv').config();

const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const seedInitialData = require('./utils/seedData');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const registerReminderListener = require('./listeners/reminderListener');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Register background event listeners once
registerReminderListener();

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'MediSlot API' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT;

async function startServer() {
  if (!PORT || !process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('Missing required environment variables (PORT, MONGO_URI, JWT_SECRET).');
    process.exit(1);
  }

  try {
    await connectDB();
    await seedInitialData();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
