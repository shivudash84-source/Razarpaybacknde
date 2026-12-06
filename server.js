const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const app = express();
app.use(express.json());

// Vercel Dashboard ke Environment Variables se keys uthayega
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const webhookSecret = process.env.WEBHOOK_SECRET;
let userDatabase = {}; // Temporary memory

// 1. Root Route (Browser mein test karne ke liye)
app.get('/', (req, res) => {
  res.send('✅ Auto Payment Backend is running successfully!');
});

// 2. Subscription Create Endpoint
app.post('/api/create-subscription', async (req, res) => {
  try {
    const { plan_id, total_count, user_id } = req.body;
    const subscription = await razorpay.subscriptions.create({
      plan_id: plan_id,
      customer_notify: 1,
      total_count: total_count || 12,
      notes: { user_id: user_id }
    });
    userDatabase[user_id] = { status: "inactive" };
    res.json({ subscription_id: subscription.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Webhook Endpoint
app.post('/api/webhook', (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const expectedSignature = crypto.createHmac('sha256', webhookSecret)
    .update(JSON.stringify(req.body)).digest('hex');

  if (signature !== expectedSignature) {
    return res.status(400).send('Invalid signature');
  }

  if (req.body.event === 'subscription.authenticated' || req.body.event === 'subscription.charged') {
    const userId = req.body.payload.subscription.entity.notes.user_id; 
    if (userId && userDatabase[userId]) {
      userDatabase[userId].status = "active";
      console.log(`✅ SUCCESS: User ${userId} is now ACTIVE!`);
    }
  }
  res.status(200).send('OK');
});

// 4. Check Status Endpoint
app.get('/api/check-status', (req, res) => {
  const userId = req.query.user_id;
  res.json({ status: userDatabase[userId] ? userDatabase[userId].status : "not_found" });
});

// Vercel ke liye app.listen nahi hota
module.exports = app;
