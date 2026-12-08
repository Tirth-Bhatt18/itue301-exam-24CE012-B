require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const requestLogger = require('./middleware/requestLogger');
const apiRoutes = require('./routes');

require('./events/listeners/reminderListener');

const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1', apiRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`MediSlot API listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.error(`Unable to start server: ${error.message}`);
    process.exitCode = 1;
  });
