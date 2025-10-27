// --- 1. Import Dependencies ---
require('dotenv').config(); // Loads environment variables from .env file
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// --- 2. Initialize Application ---
const app = express();
const PORT = process.env.PORT || 3000;

// --- 3. Middleware ---
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse JSON request bodies
app.use(express.static('public')); // Serve static files from the 'public' directory

// --- 4. Database Connection ---
const dbURI = process.env.MONGODB_URI;
mongoose.connect(dbURI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => {
      console.error('Error connecting to MongoDB. Please check your .env file and network access rules.');
      console.error(err);
  });

// --- 5. Database Schema & Model ---
const expenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true, enum: ['Food', 'Transportation', 'Entertainment', 'Utilities', 'Other'] },
  date: { type: Date, default: Date.now },
});
const Expense = mongoose.model('Expense', expenseSchema);

// --- 6. API Routes (RESTful Endpoints) ---

// GET: /api/expenses (Read all expenses)
app.get('/api/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1 }); // Newest first
    res.json(expenses);
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// POST: /api/expenses (Create a new expense)
app.post('/api/expenses', async (req, res) => {
  const { description, amount, category } = req.body;
  if (!description || !amount || !category) {
    return res.status(400).json({ message: 'Please provide description, amount, and category.' });
  }
  const expense = new Expense({ description, amount, category });
  try {
    const newExpense = await expense.save();
    res.status(201).json(newExpense);
  } catch (err) { 
    res.status(400).json({ message: err.message }); 
  }
});

// PUT: /api/expenses/:id (Update an expense)
app.put('/api/expenses/:id', async (req, res) => {
  try {
    const updatedExpense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedExpense) return res.status(404).json({ message: 'Expense not found' });
    res.json(updatedExpense);
  } catch (err) { 
    res.status(400).json({ message: err.message }); 
  }
});

// DELETE: /api/expenses/:id (Delete an expense)
app.delete('/api/expenses/:id', async (req, res) => {
  try {
    const deletedExpense = await Expense.findByIdAndDelete(req.params.id);
    if (!deletedExpense) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Expense deleted successfully' });
  } catch (err) { 
    res.status(500).json({ message: err.message }); 
  }
});

// --- 7. Start Server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});