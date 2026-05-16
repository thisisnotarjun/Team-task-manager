const express = require('express');
const Task = require('../models/Task');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Get all tasks (optionally filter by project or assignedTo)
router.get('/', protect, async (req, res) => {
  try {
    const { project, assignedTo } = req.query;
    let query = {};
    if (project) query.project = project;
    if (assignedTo) query.assignedTo = assignedTo;

    const tasks = await Task.find(query).populate('project', 'name').populate('assignedTo', 'name email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a task (Admin only)
router.post('/', protect, admin, async (req, res) => {
  try {
    const { title, description, project, assignedTo, dueDate } = req.body;
    const task = new Task({ title, description, project, assignedTo, dueDate });
    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a task
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Allow members to update status if they are assigned to the task
    // Admins can update anything
    if (req.user.role !== 'Admin' && task.assignedTo && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    if (req.user.role === 'Admin') {
      task.title = req.body.title || task.title;
      task.description = req.body.description || task.description;
      task.assignedTo = req.body.assignedTo || task.assignedTo;
      task.dueDate = req.body.dueDate || task.dueDate;
    }
    task.status = req.body.status || task.status;

    const updatedTask = await task.save();
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a task (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (task) {
      await Task.deleteOne({ _id: task._id });
      res.json({ message: 'Task removed' });
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
