/**
 * File: update.spec.js
 * Author: Darwin Pena Cabrera
 * Date: 12/06/2026
 * Description: Unit tests for the Update Task API.
 */

const request = require('supertest');

// Mock the Task model to avoid requiring a MongoDB connection.
jest.mock('../../../src/models/task', () => {
  return jest.fn();
});

const Task = require('../../../src/models/task');
const app = require('../../../src/app');

describe('PUT /api/tasks/:id', () => {
  const taskId = '507f1f77bcf86cd799439011';

  const validTask = {
    title: 'Complete WEB450 Sprint 2',
    description: 'Finish the Update Task API',
    status: 'In Progress',
    priority: 'High',
    projectId: 1
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Successful Task Update
   * Verifies that the API updates an existing task
   * and returns HTTP status 200.
   */
  it('should update a task and return 200', async () => {
    const updatedTask = {
      _id: taskId,
      ...validTask
    };

    Task.findByIdAndUpdate = jest.fn().mockResolvedValue(updatedTask);

    const response = await request(app)
      .put(`/api/tasks/${taskId}`)
      .send(validTask);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(updatedTask);
    expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
      taskId,
      validTask,
      {
        new: true,
        runValidators: true
      }
    );
  });

  /**
   * Test 2: Invalid Task Data
   * Verifies that the API rejects missing required fields
   * and returns HTTP status 400.
   */
  it('should return 400 when required fields are missing', async () => {
    const invalidTask = {
      title: 'Incomplete Task',
      projectId: 1
    };

    const response = await request(app)
      .put(`/api/tasks/${taskId}`)
      .send(invalidTask);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid task data');
    expect(Task.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  /**
   * Test 3: Task Not Found
   * Verifies that the API returns HTTP status 404
   * when the requested task does not exist.
   */
  it('should return 404 when the task does not exist', async () => {
    Task.findByIdAndUpdate = jest.fn().mockResolvedValue(null);

    const response = await request(app)
      .put(`/api/tasks/${taskId}`)
      .send(validTask);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Task not found.');
  });

  /**
   * Test 4: Invalid MongoDB ObjectId
   * Verifies that the API rejects an invalid task ID
   * and returns HTTP status 400.
   */
  it('should return 400 when the task ID is invalid', async () => {
    const response = await request(app)
      .put('/api/tasks/invalid-id')
      .send(validTask);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid task ID.');
    expect(Task.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  /**
   * Test 5: Duplicate Task Title
   * Verifies that the API handles a duplicate title
   * and returns HTTP status 409.
   */
  it('should return 409 when the task title already exists', async () => {
    const duplicateError = new Error('Duplicate key');
    duplicateError.code = 11000;

    Task.findByIdAndUpdate = jest.fn().mockRejectedValue(duplicateError);

    const response = await request(app)
      .put(`/api/tasks/${taskId}`)
      .send(validTask);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      'A task with this title already exists.'
    );
  });
});