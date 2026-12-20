/**
 * File: index.js
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: API routes for project management.
 *
 * Sprint 3, Student C: GET /api/projects (list all projects).
 * Create and read project routes (Students A and B) are added to this same file.
 *
 * Sprint 4, Student C (Clifford Smith, 12/19/2026):
 *   Added GET /api/projects/search (search projects by name), placed ABOVE GET /:projectId on purpose.
 *
 * Sprint 4 integration (Clifford Smith, 12/20/2026):
 *   DELETE /api/projects/:projectId now also deletes every task that belongs to the project (TDD Story 9).
 */

const express = require('express');
const Project = require('../../models/project');
// Sprint 4 integration: the Task model, so deleting a project can also delete its tasks
const Task = require('../../models/task');

const router = express.Router();

const Ajv = require('ajv');
const createError = require('http-errors');

const ajv = new Ajv({ allErrors: true });

const createProjectSchema = {
  type: 'object',
  properties: {
    projectId: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    description: { type: 'string' },
    startDate: { type: 'string' },
    endDate: { type: 'string' }
  },
  required: ['projectId', 'name', 'startDate'],
  additionalProperties: false
};

const validateCreateProject = ajv.compile(createProjectSchema);

// Sprint 3, Student C: GET /api/projects - List all projects
router.get('/', async (req, res, next) => {
  try {
    // Find every project document in the Projects collection
    const projects = await Project.find();
    return res.status(200).json(projects);
  } catch (error) {
    // Anything unexpected goes to the shared error handler (500)
    next(error);
  }
});


// Sprint 4, Student C: GET /api/projects/search - Search projects by name
// Query string: name (required; partial, case-insensitive match)
// IMPORTANT: keep this route ABOVE GET /:projectId, or Express reads "search" as a project ID.
router.get('/search', async (req, res, next) => {
  try {
    // String(... ?? '') turns a missing name into '' so a missing name and a blank name are handled the same way
    const name = String(req.query.name ?? '').trim();

    // The Group 1 TDD search story needs a value to search for, so reject an empty search
    if (!name) {
      throw createError(400, 'Provide a project name to search.');
    }

    // Escape regex characters so a name such as "a.b(" is searched as plain text
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Partial, case-insensitive match on the project name.
    // No matches is not an error: the caller gets 200 and an empty array.
    const projects = await Project.find({ name: { $regex: escapedName, $options: 'i' } });
    return res.status(200).json(projects);
  } catch (error) {
    // The 400 above and unexpected database errors (500) both go to the shared error handler
    next(error);
  }
});


// Sprint 3, Student B: GET /api/projects/:projectId - Read a project by ID
router.get('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Make sure the project ID is a valid number
    if (!/^\d+$/.test(projectId)) {
      return next(createError(400, 'Invalid project ID.'));
    }

    // Find the project using its numeric projectId field
    const project = await Project.findOne({
      projectId: Number(projectId)
    });

    // Return 404 if the project does not exist
    if (!project) {
      return next(createError(404, 'Project not found.'));
    }

    return res.status(200).json(project);
  } catch (error) {
    // Send unexpected errors to the shared error handler
    next(error);
  }
});


// Sprint 3, Student A: POST /api/projects - Create a new project
router.post('/', async (req, res, next) => {
  try {
    if (!validateCreateProject(req.body)) {
      return next(createError(400, 'Invalid project data.'));
    }

    const { projectId, name, description, startDate, endDate } = req.body;

    // Validate required name and dates
    if (!name.trim()) {
      return next(createError(400, 'Project name is required.'));
    }

    const start = new Date(startDate);
    if (Number.isNaN(start.getTime())) {
      return next(createError(400, 'Invalid start date.'));
    }

    if (endDate !== undefined) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime()) || end <= start) {
        return next(createError(
          400,
          'End date must be valid and after start date.'
        ));
      }
    }

    const project = new Project(req.body);
    const savedProject = await project.save();

    return res.status(201).json(savedProject);
  } catch (error) {
    if (error.code === 11000) {
      return next(createError(
        409,
        'A project with this ID already exists.'
      ));
    }

    if (error.name === 'ValidationError') {
      return next(createError(400, error.message));
    }

    next(error);
  }
});

// Sprint 4, Student A: PUT /api/projects/:projectId - Update an existing project
router.put('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Validate the project ID
    if (!/^\d+$/.test(projectId)) {
      return next(createError(400, 'Invalid project ID.'));
    }

    // Allow only fields that can be updated
    const allowedFields = ['name', 'description', 'startDate', 'endDate'];
    const fields = Object.keys(req.body || {});

    if (
      fields.length === 0 ||
      fields.some(field => !allowedFields.includes(field))
    ) {
      return next(createError(400, 'Invalid project data.'));
    }

    // Find the existing project
    const project = await Project.findOne({
      projectId: Number(projectId)
    });

    if (!project) {
      return next(createError(404, 'Project not found.'));
    }

    // Update only the fields provided
    for (const field of fields) {
      project[field] = req.body[field];
    }

    // Validate the required project name
    if (typeof project.name !== 'string' || !project.name.trim()) {
      return next(createError(400, 'Project name is required.'));
    }

    // Validate the start date
    const start = new Date(project.startDate);

    if (Number.isNaN(start.getTime())) {
      return next(createError(400, 'Invalid start date.'));
    }

    // Validate the optional end date
    if (project.endDate != null) {
      const end = new Date(project.endDate);

      if (Number.isNaN(end.getTime()) || end <= start) {
        return next(createError(
          400,
          'End date must be valid and after start date.'
        ));
      }
    }

    const updatedProject = await project.save();

    return res.status(200).json(updatedProject);
  } catch (error) {
    if (error.name === 'ValidationError' ||
        error.name === 'CastError') {
      return next(createError(400, error.message));
    }

    next(error);
  }
});

// Sprint 4, Student B: DELETE /api/projects/:projectId - Delete a project
router.delete('/:projectId', async (req, res, next) => {
  try {
    const { projectId } = req.params;

    // Validate the project ID
    if (!/^\d+$/.test(projectId)) {
      return next(createError(400, 'Invalid project ID.'));
    }

    // Find and delete the project using its numeric projectId
    const project = await Project.findOneAndDelete({
      projectId: Number(projectId)
    });

    // Return 404 if the project does not exist
    if (!project) {
      return next(createError(404, 'Project not found.'));
    }

    // Sprint 4 integration (TDD Story 9): delete every task that belongs to this project
    const taskResult = await Task.deleteMany({ projectId: Number(projectId) });

    return res.status(200).json({
      message: 'Project deleted successfully.',
      deletedTasks: taskResult.deletedCount
    });
  } catch (error) {
    // Send unexpected database errors to the shared error handler
    next(error);
  }
});

module.exports = router;
