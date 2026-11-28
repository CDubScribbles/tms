/**
 * File: index.spec.js
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: Unit tests for the Create Task API.
 */

const request = require('supertest');

// Mock the Task model to avoid requiring a MongoDB connection.
jest.mock('../../../src/models/task', () => {
  return jest.fn();
});

const Task = require('../../../src/models/task');
const app = require('../../../src/app');

describe('POST /api/tasks', () => {
  const validTask = {
    title: 'Complete WEB450 Assignment',
    description: 'Finish the Create Task API',
    status: 'Pending',
    priority: 'High',
    projectId: 1
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Successful Task Creation
   * Verifies that the API creates a task with valid data
   * and returns HTTP status 201 with the saved task.
   */
  it('should create a task and return 201', async () => {
    const savedTask = {
      _id: 'task123',
      ...validTask
    };

    Task.mockImplementation(() => ({
      save: jest.fn().mockResolvedValue(savedTask)
    }));

    const response = await request(app)
      .post('/api/tasks')
      .send(validTask);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(savedTask);
    expect(Task).toHaveBeenCalledWith(validTask);
  });

  /**
   * Test 2: Missing Required Fields
   * Verifies that the API rejects a task when required
   * fields are missing and returns HTTP status 400.
   */
  it('should return 400 when required fields are missing', async () => {
    const invalidTask = {
      title: 'Incomplete Task',
      projectId: 1
    };

    const response = await request(app)
      .post('/api/tasks')
      .send(invalidTask);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid task data');
    expect(Task).not.toHaveBeenCalled();
  });

  /**
   * Test 3: Duplicate Task Title
   * Verifies that the API handles a duplicate title
   * error and returns HTTP status 409.
   */
  it('should return 409 when the task title already exists', async () => {
    const duplicateError = new Error('Duplicate key');
    duplicateError.code = 11000;

    Task.mockImplementation(() => ({
      save: jest.fn().mockRejectedValue(duplicateError)
    }));

    const response = await request(app)
      .post('/api/tasks')
      .send(validTask);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      'A task with this title already exists.'
    );
  });
});