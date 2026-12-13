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

module.exports = router;
