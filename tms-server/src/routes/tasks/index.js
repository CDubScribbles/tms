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

// Validation schema for updating a task
const updateTaskSchema = {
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

const validateUpdateTask = ajv.compile(updateTaskSchema);

// Sprint 1, Student A: POST /api/tasks - Create a new task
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

// Sprint 1, Student B: GET /api/tasks/:id - Read a task by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check that the ID is a valid MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    // Find the task using its ID
    const task = await Task.findById(id);

    // Return 404 if the task does not exist
    if (!task) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    return res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

// Sprint 2, Student A: PUT /api/tasks/:id - Update an existing task
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check that the ID is a valid MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    // Validate the updated task data
    if (!validateUpdateTask(req.body)) {
      return res.status(400).json({
        message: 'Invalid task data',
        errors: validateUpdateTask.errors
      });
    }

    // Update the task and return the updated document
    const updatedTask = await Task.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    // Return 404 if the task does not exist
    if (!updatedTask) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    return res.status(200).json(updatedTask);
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

module.exports = router;
