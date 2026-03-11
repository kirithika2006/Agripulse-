const express = require('express');
const router = express.Router();
const yourCropController = require('../controllers/yourCropController');

router.get('/weather', yourCropController.getWeather);
router.post('/recommendations', yourCropController.getRecommendations);

module.exports = router;
