const VALID_LANGUAGES = ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'English'];
const VALID_STATUSES  = ['pending', 'approved', 'rejected'];

function validateApplication(req, res, next) {
  const { name, mobile, amount, purpose, language } = req.body;
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('name must be at least 2 characters');
  }

  if (!mobile || !/^\+?[0-9]{7,15}$/.test(mobile.trim())) {
    errors.push('mobile must be a valid phone number (7–15 digits, optional leading +)');
  }

  const parsedAmount = parseFloat(amount);
  if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
    errors.push('amount must be a positive number');
  }

  if (!purpose || typeof purpose !== 'string' || purpose.trim().length < 3) {
    errors.push('purpose must be at least 3 characters');
  }

  if (!language || !VALID_LANGUAGES.includes(language)) {
    errors.push(`language must be one of: ${VALID_LANGUAGES.join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  next();
}

function validateStatus(req, res, next) {
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: 'Validation failed',
      details: [`status must be one of: ${VALID_STATUSES.join(', ')}`],
    });
  }
  next();
}

module.exports = { validateApplication, validateStatus };
