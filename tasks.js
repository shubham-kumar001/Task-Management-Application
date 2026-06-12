const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async(req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id }).sort('-createdAt');
        res.json({ success: true, tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.post('/', async(req, res) => {
    try {
        const task = await Task.create({...req.body, user: req.user.id });
        const io = req.app.get('io');
        io.emit('taskUpdated', task);
        res.status(201).json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.put('/:id', async(req, res) => {
    try {
        const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user.id },
            req.body, { new: true }
        );
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
        const io = req.app.get('io');
        io.emit('taskUpdated', task);
        res.json({ success: true, task });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.delete('/:id', async(req, res) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
        const io = req.app.get('io');
        io.emit('taskDeleted', req.params.id);
        res.json({ success: true, message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;