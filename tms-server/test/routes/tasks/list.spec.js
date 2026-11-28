/**
 * File: list.spec.js
 * Author: Clifford Smith
 * Date: 11/28/2026
 * Description: Unit tests for the List Tasks API (Sprint 1, Student C, T5).
 */

const request = require('supertest');

// Mock the Task model so no MongoDB connection is needed.
jest.mock('../../../src/models/task', () => ({
  find: jest.fn()
}));

const Task = require('../../../src/models/task');
const app = require('../../../src/app');

describe('GET /api/tasks', () => {
  const mockTasks = [
    { _id: 'task1', title: 'Write the TDD', status: 'Completed', priority: 'High', projectId: 1000 },
    { _id: 'task2', title: 'Build the list API', status: 'In Progress', priority: 'Medium', projectId: 1000 }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: returns every task with status 200
  it('should return 200 and an array of all tasks', async () => {
    Task.find.mockResolvedValue(mockTasks);

    const response = await request(app).get('/api/tasks');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockTasks);
    expect(Task.find).toHaveBeenCalledTimes(1);
  });

  // Test 2: an empty collection is not an error
  it('should return 200 and an empty array when there are no tasks', async () => {
    Task.find.mockResolvedValue([]);

    const response = await request(app).get('/api/tasks');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Test 3: a database failure becomes a 500 from the shared error handler
  it('should return 500 when the database call fails', async () => {
    Task.find.mockRejectedValue(new Error('Database error'));

    const response = await request(app).get('/api/tasks');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database error');
  });
});