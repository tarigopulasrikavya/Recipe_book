const router = require('express').Router();
const passport = require('../passport');
const { Recipe } = require('../models');
const { upload } = require('../cloudinary');

const auth = passport.authenticate('jwt', { session: false });

const buildFilters = (query) => {
  const filter = {};
  if (query.search) filter.$or = [
    { name: { $regex: query.search, $options: 'i' } },
    { 'ingredients.name': { $regex: query.search, $options: 'i' } },
  ];
  if (query.category) filter.category = query.category;
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.region) filter.region = { $regex: query.region, $options: 'i' };
  if (query.season) filter.season = { $in: [query.season, 'All Year'] };
  if (query.dietary_tags) filter.dietary_tags = { $in: query.dietary_tags.split(',') };
  if (query.min_health || query.max_health) {
    filter.health_score = {};
    if (query.min_health) filter.health_score.$gte = Number(query.min_health);
    if (query.max_health) filter.health_score.$lte = Number(query.max_health);
  }
  if (query.cook_time) {
    const ranges = { quick: [0, 20], medium: [21, 40], standard: [41, 60], slow: [61, 9999] };
    const r = ranges[query.cook_time];
    if (r) filter.cook_time = { $gte: r[0], $lte: r[1] };
  }
  return filter;
};

router.get('/', async (req, res) => {
  const recipes = await Recipe.find(buildFilters(req.query)).sort({ createdAt: -1 });
  res.json(recipes);
});

router.get('/favorites', async (req, res) => {
  const recipes = await Recipe.find({ is_favorite: true }).sort({ createdAt: -1 });
  res.json(recipes);
});

router.get('/seasonal', async (req, res) => {
  const { season } = req.query;
  const recipes = await Recipe.find({ $or: [{ season }, { season: 'All Year' }] });
  res.json(recipes);
});

router.get('/region', async (req, res) => {
  const { region } = req.query;
  const recipes = await Recipe.find({ region: { $regex: region || '', $options: 'i' } });
  res.json(recipes);
});

router.get('/stats', async (req, res) => {
  const [total, favorites, byCategory, byDifficulty, avgHealth] = await Promise.all([
    Recipe.countDocuments(),
    Recipe.countDocuments({ is_favorite: true }),
    Recipe.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Recipe.aggregate([{ $group: { _id: '$difficulty', count: { $sum: 1 } } }]),
    Recipe.aggregate([{ $group: { _id: null, avg: { $avg: '$health_score' } } }]),
  ]);
  res.json({ total, favorites, byCategory, byDifficulty, avgHealth: avgHealth[0]?.avg || 0 });
});

router.get('/:id', async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
  res.json(recipe);
});

router.post('/', auth, async (req, res) => {
  const data = { ...req.body, userId: req.user._id };
  if (data.ingredients && typeof data.ingredients === 'string') data.ingredients = JSON.parse(data.ingredients);
  if (data.steps && typeof data.steps === 'string') data.steps = JSON.parse(data.steps);
  if (data.nutrients && typeof data.nutrients === 'string') data.nutrients = JSON.parse(data.nutrients);
  if (data.dietary_tags && typeof data.dietary_tags === 'string') data.dietary_tags = JSON.parse(data.dietary_tags);
  const recipe = await Recipe.create(data);
  res.status(201).json(recipe);
});

router.put('/:id', auth, async (req, res) => {
  const data = { ...req.body };
  if (data.ingredients && typeof data.ingredients === 'string') data.ingredients = JSON.parse(data.ingredients);
  if (data.steps && typeof data.steps === 'string') data.steps = JSON.parse(data.steps);
  if (data.nutrients && typeof data.nutrients === 'string') data.nutrients = JSON.parse(data.nutrients);
  if (data.dietary_tags && typeof data.dietary_tags === 'string') data.dietary_tags = JSON.parse(data.dietary_tags);
  const recipe = await Recipe.findByIdAndUpdate(req.params.id, data, { new: true });
  if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
  res.json(recipe);
});

router.patch('/:id/favorite', auth, async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
  recipe.is_favorite = !recipe.is_favorite;
  await recipe.save();
  res.json(recipe);
});

router.delete('/:id', auth, async (req, res) => {
  await Recipe.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

router.post('/upload', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ imageUrl: req.file.path });
});

module.exports = router;
