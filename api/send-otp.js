// Legacy browser-generated OTP relay intentionally disabled.
// Supabase Auth now handles OTP delivery and verification.
module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(410).json({ ok: false, error: 'Use Supabase Auth for OTP.' });
};
