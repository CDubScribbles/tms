/**
 * File: search.spec.js
 * Author: Clifford Smith
 * Date: 12/06/2026
 * Description: Unit tests for the Search Tasks API (Sprint 2, Student C).
 */

const request = require('supertest');

// Mock the Task model so no MongoDB connection is needed.
jest.mock('../../../src/models/task', () => ({
  find: jest.fn()
}));

const Task = require('../../../src/models/task');
const app = require('../../../src/app');

describe('GET /api/tasks/search', () => {
  const mockTasks = [
    { _id: 'task1', title: 'Complete project documentation', status: 'Pending', priority: 'High', projectId: 1000 }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: filters are turned into a query and matching tasks come back with 200.
  // This also proves /search is registered before /:id (otherwise it would return 400 "Invalid task ID.").
  it('should return 200 and the matching tasks for a title and status search', async () => {
    Task.find.mockResolvedValue(mockTasks);

    const response = await request(app)
      .get('/api/tasks/search')
      .query({ title: 'doc', status: 'Pending' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockTasks);
    expect(Task.find).toHaveBeenCalledWith({
      title: { $regex: 'doc', $options: 'i' },
      status: 'Pending'
    });
  });

  // Test 2: no matches is not an error
  it('should return 200 and an empty array when nothing matches', async () => {
    Task.find.mockResolvedValue([]);

    const response = await request(app)
      .get('/api/tasks/search')
      .query({ projectId: '1000' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    // projectId arrives as text in the URL and must reach the database as a Number
    expect(Task.find).toHaveBeenCalledWith({ projectId: 1000 });
  });

  // Test 3: the TDD requires at least one search value
  it('should return 400 when no search value is provided', async () => {
    const response = await request(app).get('/api/tasks/search');

    expect(response.status).toBe(400);
    expect(response.body.type).toBe('error');
    expect(response.body.message).toBe(
      'Provide at least one search value: title, status, priority or projectId.'
    );
    expect(Task.find).not.toHaveBeenCalled();
  });

  // Test 4: a status outside the allowed list is rejected before the database is touched
  it('should return 400 when the status is not allowed', async () => {
    const response = await request(app)
      .get('/api/tasks/search')
      .query({ status: 'Done' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid status. Use Pending, In Progress or Completed.');
    expect(Task.find).not.toHaveBeenCalled();
  });

  // Test 5: regex characters in the title are searched as plain text
  it('should escape regex characters in the title', async () => {
    Task.find.mockResolvedValue([]);

    await request(app).get('/api/tasks/search').query({ title: 'a.b(c' });

    expect(Task.find).toHaveBeenCalledWith({
      title: { $regex: 'a\\.b\\(c', $options: 'i' }
    });
  });

  // Test 6: a database failure becomes a 500 from the shared error handler
  it('should return 500 when the database call fails', async () => {
    Task.find.mockRejectedValue(new Error('Database error'));

    const response = await request(app)
      .get('/api/tasks/search')
      .query({ title: 'doc' });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database error');
  });
});