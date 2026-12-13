/**
 * File: project.js
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Mongoose model for projects in the Task Management System (Sprint 3, Student C).
 *              Fields follow the project specification and the Group 1 TDD:
 *              projectId, name, description, startDate, endDate, dateCreated, dateModified.
 *              Shared by the create, read and list project features.
 */

const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  // Sprint 3, Student C: tasks point at a project with this number (the Task model's projectId)
  projectId: {
    type: Number,
    required: true,
    unique: true
  },
  // Business rule: a project must have a name
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  // Business rule: a project must have a valid start date
  startDate: {
    type: Date,
    required: true
  },
  // Business rule: endDate is optional, but if given it must be after startDate
  endDate: {
    type: Date,
    validate: {
      validator: function (value) {
        return !value || !this.startDate || value > this.startDate;
      },
      message: 'endDate must be after startDate.'
    }
  }
}, {
  // Same timestamp names as the Task model and the specification
  timestamps: {
    createdAt: 'dateCreated',
    updatedAt: 'dateModified'
  },
  // The specification calls the collection "Projects" (the Task model uses "Tasks")
  collection: 'Projects'
});

module.exports = mongoose.model('Project', projectSchema);
