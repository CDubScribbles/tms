/**
 * File: task.js
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: Mongoose model for the Task Management System.
 */

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'In Progress', 'Completed']
  },
  priority: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High']
  },
  dueDate: {
    type: Date
  },
  projectId: {
    type: Number,
    required: true
  }
}, {
  timestamps: {
    createdAt: 'dateCreated',
    updatedAt: 'dateModified'
  },
  collection: 'Tasks'
});

module.exports = mongoose.model('Task', taskSchema);