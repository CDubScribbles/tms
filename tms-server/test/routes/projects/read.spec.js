
/**
 * File: read.spec.js
 * Author: Boyd Vigness
 * Date: 12/13/2026
 * Description: Unit tests for the Read Project API
 *              (Sprint 3, Student B).
 */

const request = require('supertest');

// Mock the Project model so no MongoDB connection is needed.
jest.mock('../../../src/models/project', () => ({
  findOne: jest.fn()
}));

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('GET /api/projects/:projectId', () => {
  const mockProject = {
    _id: '507f1f77bcf86cd799439011',
    projectId: 1002,
    name: 'Project Gamma',
    description: 'New project for Sprint 3',
    startDate: '2026-12-13',
    endDate: '2027-01-13'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Successfully retrieve a project by its numeric projectId
  it('should return 200 and the requested project', async () => {
    Project.findOne.mockResolvedValue(mockProject);

    const response = await request(app).get('/api/projects/1002');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockProject);
    expect(Project.findOne).toHaveBeenCalledWith({ projectId: 1002 });
  });

  // Test 2: Return 404 when the project does not exist
  it('should return 404 when the project is not found', async () => {
    Project.findOne.mockResolvedValue(null);

    const response = await request(app).get('/api/projects/9999');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Project not found.');
    expect(Project.findOne).toHaveBeenCalledWith({ projectId: 9999 });
  });

  // Test 3: Reject an invalid project ID
  it('should return 400 when the project ID is invalid', async () => {
    const response = await request(app).get('/api/projects/abc');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid project ID.');
    expect(Project.findOne).not.toHaveBeenCalled();
  });

  // Test 4: Return 500 when the database fails
  it('should return 500 when the database fails', async () => {
    Project.findOne.mockRejectedValue(new Error('Database failure'));

    const response = await request(app).get('/api/projects/1002');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database failure');
  });
});
