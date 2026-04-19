require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const passport = require('./passport');

const app = express();
app.use(cors({ 
  origin: [
    'http://localhost:3000',
    'https://recipe-book-alpha-gray.vercel.app',
    process.env.CLIENT_URL
  ], 
  credentials: true 
}));
app.use(express.json());
app.use(passport.initialize());

app.use('/auth', require('./routes/auth'));
app.use('/recipes', require('./routes/recipes'));

app.post('/upload', passport.authenticate('jwt', { session: false }), require('./cloudinary').upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ imageUrl: req.file.path });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Server error' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () => console.log(`Server running on port ${process.env.PORT || 5000}`));
  })
  .catch(err => { console.error('MongoDB connection error:', err); process.exit(1); });
