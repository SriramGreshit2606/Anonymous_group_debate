const mongoose = require('mongoose');
const Reply = mongoose.model('Reply');
const Debate = mongoose.model('Debate');

async function listByDebate(req, res) {
  try {
    const { id: debateId } = req.params;
    const replies = await Reply.find({ debateId }).sort({ createdAt: 1 }).lean();
    res.json(replies.map((r, i) => ({
      _id: r._id,
      debateId: r.debateId,
      // Display anonymous pseudonyms per reply
      author: `Anonymous#${(r.userId.toString().slice(-4))}`,
      content: r.content,
      createdAt: r.createdAt,
    })));
  } catch (e) {
    res.status(500).json({ message: 'Failed to list replies' });
  }
}

async function create(req, res) {
  try {
    const { id: debateId } = req.params;
    const { content } = req.body || {};
    if (!content) return res.status(400).json({ message: 'Content required' });

    const debate = await Debate.findById(debateId);
    if (!debate) return res.status(404).json({ message: 'Debate not found' });
    if (debate.status !== 'open') return res.status(400).json({ message: 'Debate is closed' });

    const count = await Reply.countDocuments({ debateId, userId: req.user.sub });
    if (count >= 3) return res.status(403).json({ message: 'Reply limit reached (3 per user per debate)' });

    const reply = await Reply.create({ debateId, userId: req.user.sub, content });
    res.status(201).json({
      _id: reply._id,
      debateId: reply.debateId,
      author: `Anonymous#${(reply.userId.toString().slice(-4))}`,
      content: reply.content,
      createdAt: reply.createdAt,
    });
  } catch (e) {
    res.status(500).json({ message: 'Failed to create reply' });
  }
}

module.exports = { listByDebate, create };
