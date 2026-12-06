
/**
 * File: delete.spec.js
 * Author: Boyd Vigness
 * Date: 12/06/2026
 * Description: Unit tests for deleting a task by ID.
 */

const request = require('supertest');
const app = require('../../../src/app');
const Task = require('../../../src/models/task');

jest.mock('../../../src/models/task', () => ({
  findByIdAndDelete: jest.fn()
}));

describe('DELETE /api/tasks/:id', () => {
  const taskId = '507f1f77bcf86cd799439011';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test successfully deleting a task
  it('should delete a task and return a success message', async () => {
    Task.findByIdAndDelete.mockResolvedValue({
      _id: taskId,
      title: 'Complete WEB450 Assignment'
    });

    const response = await request(app)
      .delete(`/api/tasks/${taskId}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Task deleted successfully.');
    expect(Task.findByIdAndDelete).toHaveBeenCalledWith(taskId);
  });

  // Test returning 404 when the task does not exist
  it('should return 404 when the task is not found', async () => {
    Task.findByIdAndDelete.mockResolvedValue(null);

    const response = await request(app)
      .delete(`/api/tasks/${taskId}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Task not found.');
  });

  // Test returning 400 when the task ID is invalid
  it('should return 400 when the task ID is invalid', async () => {
    const response = await request(app)
      .delete('/api/tasks/invalid-id');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid task ID.');
    expect(Task.findByIdAndDelete).not.toHaveBeenCalled();
  });

  // Test handling a database error
  it('should return 500 when a database error occurs', async () => {
    Task.findByIdAndDelete.mockRejectedValue(
      new Error('Database error')
    );

    const response = await request(app)
      .delete(`/api/tasks/${taskId}`);

    expect(response.status).toBe(500);
  });
});
