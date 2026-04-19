const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({ name: String, quantity: String }, { _id: false });

const recipeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  description: String,
  imageUrl: String,
  category: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Drinks'], default: 'Dinner' },
  season: { type: String, enum: ['Spring', 'Summer', 'Autumn', 'Winter', 'All Year'], default: 'All Year' },
  region: String,
  cook_time: Number,
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  ingredients: [ingredientSchema],
  steps: [String],
  is_favorite: { type: Boolean, default: false },
  health_score: { type: Number, min: 1, max: 10, default: 5 },
  calories_per_serving: Number,
  nutrients: [String],
  dietary_tags: [String],
  health_description: String,
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: String,
  googleId: String,
  preferredLanguage: { type: String, default: 'en' },
}, { timestamps: true });

module.exports = {
  Recipe: mongoose.model('Recipe', recipeSchema),
  User: mongoose.model('User', userSchema),
};
