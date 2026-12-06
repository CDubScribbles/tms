/**
 * File: index.js
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: API routes for task management.
 *
 * Sprint 2, Student C changes in this file (Clifford Smith, 12/06/2026):
 *   1. Added the http-errors import (course error format for validation errors).
 *   2. Added GET /api/tasks/search, placed ABOVE GET /:id on purpose.
 */

const express = require('express');
const Ajv = require('ajv');
const Task = require('../../models/task');
// Sprint 2, Student C: createError lets a 400 use the course error format { type, status, message }
const createError = require('http-errors');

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

// Sprint 2, Student C: allowed filter values (same lists as the Task model)
const searchStatuses = ['Pending', 'In Progress', 'Completed'];
const searchPriorities = ['Low', 'Medium', 'High'];

// Sprint 2, Student C: GET /api/tasks/search - Search tasks
// Query string (at least one): title (partial, case-insensitive), status, priority, projectId
// IMPORTANT: keep this route ABOVE GET /:id, or Express reads "search" as a task ID.
router.get('/search', async (req, res, next) => {
  try {
    // String(... ?? '') turns a missing value into '' so every filter is handled the same way
    const title = String(req.query.title ?? '').trim();
    const status = String(req.query.status ?? '').trim();
    const priority = String(req.query.priority ?? '').trim();
    const projectId = String(req.query.projectId ?? '').trim();

    // Build the filter from only the values the caller actually sent
    const filter = {};

    if (title) {
      // Escape regex characters so a title such as "a.b(" is searched as plain text
      const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: escapedTitle, $options: 'i' };
    }

    if (status) {
      if (!searchStatuses.includes(status)) {
        throw createError(400, 'Invalid status. Use Pending, In Progress or Completed.');
      }
      filter.status = status;
    }

    if (priority) {
      if (!searchPriorities.includes(priority)) {
        throw createError(400, 'Invalid priority. Use Low, Medium or High.');
      }
      filter.priority = priority;
    }

    if (projectId) {
      // projectId is stored as a Number, so accept whole numbers only
      if (!/^\d+$/.test(projectId)) {
        throw createError(400, 'Invalid projectId. Use a whole number.');
      }
      filter.projectId = Number(projectId);
    }

    // The TDD requires at least one search value
    if (Object.keys(filter).length === 0) {
      throw createError(400, 'Provide at least one search value: title, status, priority or projectId.');
    }

    // No matches is not an error: the caller gets 200 and an empty array
    const tasks = await Task.find(filter);
    return res.status(200).json(tasks);
  } catch (error) {
    // 400s above and unexpected database errors (500) both go to the shared error handler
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


// Sprint 2, Student B: DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check that the ID is a valid MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        message: 'Invalid task ID.'
      });
    }

    // Find and delete the task using its ID
    const deletedTask = await Task.findByIdAndDelete(id);

    // Return 404 if the task does not exist
    if (!deletedTask) {
      return res.status(404).json({
        message: 'Task not found.'
      });
    }

    return res.status(200).json({
      message: 'Task deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
