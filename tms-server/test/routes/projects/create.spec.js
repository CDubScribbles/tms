/**
 * File: create.spec.js
 * Author: Darwin Pena Cabrera
 * Date: 12/13/2026
 * Description: Unit tests for the Create Project API
 *              (Sprint 3, Student A).
 */

const request = require('supertest');

// Mock the Project model to avoid connecting to MongoDB.
jest.mock('../../../src/models/project', () => {
  const MockProject = jest.fn();

  MockProject.prototype.save = jest.fn();

  return MockProject;
});

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('POST /api/projects', () => {
  const validProject = {
    projectId: 1002,
    name: 'Project Gamma',
    description: 'New project for Sprint 3',
    startDate: '2026-12-13',
    endDate: '2027-01-13'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Create a project successfully
  it('should return 201 when a project is created', async () => {
    const savedProject = {
      _id: '507f1f77bcf86cd799439011',
      ...validProject
    };

    Project.prototype.save.mockResolvedValue(savedProject);

    const response = await request(app)
      .post('/api/projects')
      .send(validProject);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(savedProject);
    expect(Project).toHaveBeenCalledWith(validProject);
    expect(Project.prototype.save).toHaveBeenCalledTimes(1);
  });

  // Test 2: Reject missing required fields
  it('should return 400 when the project name is missing', async () => {
    const invalidProject = {
      projectId: 1003,
      startDate: '2026-12-13'
    };

    const response = await request(app)
      .post('/api/projects')
      .send(invalidProject);

    expect(response.status).toBe(400);
    expect(Project).not.toHaveBeenCalled();
  });

  // Test 3: Reject an end date before the start date
  it('should return 400 when endDate is before startDate', async () => {
    const invalidProject = {
      ...validProject,
      endDate: '2026-12-01'
    };

    const response = await request(app)
      .post('/api/projects')
      .send(invalidProject);

    expect(response.status).toBe(400);
    expect(Project).not.toHaveBeenCalled();
  });

  // Test 4: Reject duplicate project IDs
  it('should return 409 when the project ID already exists', async () => {
    const duplicateError = new Error('Duplicate project ID');
    duplicateError.code = 11000;

    Project.prototype.save.mockRejectedValue(duplicateError);

    const response = await request(app)
      .post('/api/projects')
      .send(validProject);

    expect(response.status).toBe(409);
  });
});