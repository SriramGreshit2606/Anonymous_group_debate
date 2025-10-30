const express = require('express');
const router = express.Router();

const authCtrl = require('../controllers/auth');
const debatesCtrl = require('../controllers/debates');
const repliesCtrl = require('../controllers/replies');
const votesCtrl = require('../controllers/votes');
const aiCtrl = require('../controllers/ai');
const { requireAuth } = require('../services/auth');

// Auth
router.post('/auth/signup', authCtrl.signup);
router.post('/auth/login', authCtrl.login);

// Debates
router.get('/debates', debatesCtrl.list);
router.get('/debates/:id', debatesCtrl.get);
router.post('/debates', requireAuth, debatesCtrl.create);
router.post('/debates/:id/close', requireAuth, debatesCtrl.close);

// Replies
router.get('/debates/:id/replies', repliesCtrl.listByDebate);
router.post('/debates/:id/replies', requireAuth, repliesCtrl.create);

// Votes
router.get('/debates/:id/votes', votesCtrl.tally);
router.post('/debates/:id/votes', requireAuth, votesCtrl.vote);

// AI Summary
router.post('/debates/:id/summary', requireAuth, aiCtrl.generateSummary);
router.get('/debates/:id/summary', aiCtrl.getSummary);

module.exports = router;
