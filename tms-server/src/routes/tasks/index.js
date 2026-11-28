/**
 * File: index.js
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: API routes for task management.
 */

const express = require('express');
const Ajv = require('ajv');
const Task = require('../../models/task');

const router = express.Router();
const ajv = new Ajv({ allErrors: true });

// Validation schema for creating a task
const createTaskSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', minLength: 1 },
    description: { type: 'string' },
    status: {
      type: 'string',
      enum: ['Pending', 'In Progress', 'Completed']
    },
    priority: {
      type: 'string',
      enum: ['Low', 'Medium', 'High']
    },
    dueDate: { type: 'string' },
    projectId: { type: 'integer' }
  },
  required: ['title', 'status', 'priority', 'projectId'],
  additionalProperties: false
};

const validateCreateTask = ajv.compile(createTaskSchema);

// POST /api/tasks - Create a new task
router.post('/', async (req, res, next) => {
  try {
    if (!validateCreateTask(req.body)) {
      return res.status(400).json({
        message: 'Invalid task data',
        errors: validateCreateTask.errors
      });
    }

    const task = new Task(req.body);
    const savedTask = await task.save();

    return res.status(201).json(savedTask);
  } catch (error) {
    // Duplicate task title
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A task with this title already exists.'
      });
    }

    // Mongoose validation error
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: error.message
      });
    }

    next(error);
  }
});

// Sprint 1, Student C (T5): GET /api/tasks - List all tasks
router.get('/', async (req, res, next) => {
  try {
    // Find every task document in the Tasks collection
    const tasks = await Task.find();
    return res.status(200).json(tasks);
  } catch (error) {
    // Anything unexpected goes to the shared error handler (500)
    next(error);
  }
});

module.exports = router;