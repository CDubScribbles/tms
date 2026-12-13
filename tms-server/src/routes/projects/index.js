/**
 * File: index.js
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: API routes for project management.
 *
 * Sprint 3, Student C: GET /api/projects (list all projects).
 * Create and read project routes (Students A and B) are added to this same file.
 */

const express = require('express');
const Project = require('../../models/project');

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

module.exports = router;
