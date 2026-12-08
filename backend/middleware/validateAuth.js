function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateRegistration(req, res, next) {
  const { name, email, password } = req.body;

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'name is required' });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ success: false, message: 'A valid email is required' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ success: false, message: 'password must contain at least 8 characters' });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!validateEmail(email) || typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'A valid email and password are required' });
  }

  next();
}

module.exports = { validateRegistration, validateLogin };
