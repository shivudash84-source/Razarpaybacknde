const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// ... aapke saare routes (jaise /api/create-subscription, /api/webhook) ...

// Root route (test karne ke liye)
app.get('/', (req, res) => {
  res.send('✅ Auto Payment Backend is running successfully!');
});

// ⚠️ app.listen(...) wali line HATA DEIN
// ⚠️ Sirf ye line honi chahiye:
module.exports = app;
