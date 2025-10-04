
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const accountRoutes = require('./routes/accounts');
const destinationRoutes = require('./routes/destinations');
const memberRoutes = require('./routes/members');
const logsRoutes = require('./routes/logs');
const incomingRoutes = require('./routes/incoming');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const swaggerDoc = YAML.load('./swagger.yaml');

const app = express();
connectDB();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/auth', authRoutes);
app.use('/accounts', accountRoutes);
app.use('/destinations', destinationRoutes);
app.use('/members', memberRoutes);
app.use('/logs', logsRoutes);
app.use('/server', incomingRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

module.exports = app;
if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
}
