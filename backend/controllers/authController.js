const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

async function register(req, res, next) {
  try {
    const password = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || undefined,
      password,
      role: 'patient'
    });

    return res.status(201).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    const passwordMatches = user && await bcrypt.compare(req.body.password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect' });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({ success: true, data: { token, user: publicUser(user) } });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
