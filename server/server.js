require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const Service = require('./models/Service');
const { probeService } = require('./utils/healthProbe');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`DevOpsFlow API running on port ${PORT}`));

    setInterval(async () => {
      try {
        const services = await Service.find({});
        await Promise.allSettled(services.map(s => probeService(s)));
      } catch (err) {
        console.error('Background probe cycle error:', err.message);
      }
    }, 60000);
  });
}

module.exports = app;