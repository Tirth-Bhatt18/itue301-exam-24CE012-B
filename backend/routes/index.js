const express = require('express');
const authRoutes = require('./authRoutes');
const doctorRoutes = require('./doctorRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/doctors', doctorRoutes);

module.exports = router;
