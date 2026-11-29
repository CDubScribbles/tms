
/**
 * File: read.spec.js
 * Author: Boyd Vigness
 * Date: 11/29/2026
 * Description: Unit tests for reading a task by ID.
 */

const request = require('supertest');

jest.mock('../../../src/models/task', () => ({
  findById: jest.fn()
}));

const Task = require('../../../src/models/task');
const app = require('../../../src/app');

describe('GET /api/tasks/:id', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const taskId = '507f1f77bcf86cd799439011';

  const mockTask = {
    _id: taskId,
    title: 'Complete Assignment',
    description: 'Finish the project assignment',
    status: 'Pending',
    priority: 'High',
    projectId: 1
  };

  // Test successfully retrieving a task
  it('should return a task when a valid ID is provided', async () => {
    Task.findById.mockResolvedValue(mockTask);

    const response = await request(app).get(`/api/tasks/${taskId}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockTask);
    expect(Task.findById).toHaveBeenCalledWith(taskId);
  });

  // Test when the task does not exist
  it('should return 404 when the task is not found', async () => {
    Task.findById.mockResolvedValue(null);

    const response = await request(app).get(`/api/tasks/${taskId}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Task not found.');
  });

  // Test when an invalid ID is provided
  it('should return 400 when the task ID is invalid', async () => {
    const response = await request(app).get('/api/tasks/invalid-id');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid task ID.');
    expect(Task.findById).not.toHaveBeenCalled();
  });

  // Test when the database returns an error
  it('should return 500 when a database error occurs', async () => {
    Task.findById.mockRejectedValue(new Error('Database error'));

    const response = await request(app).get(`/api/tasks/${taskId}`);

    expect(response.status).toBe(500);
  });
});
