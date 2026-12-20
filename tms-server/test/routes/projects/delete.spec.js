/**
 * File: delete.spec.js
 * Author: Boyd Vigness
 * Date: 12/19/2026
 * Description: Unit tests for the Delete Project API
 *              (Sprint 4, Student B).
 */

const request = require('supertest');

// Mock the Project model so no MongoDB connection is needed.
jest.mock('../../../src/models/project', () => ({
  findOneAndDelete: jest.fn()
}));

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('DELETE /api/projects/:projectId', () => {
  const mockProject = {
    _id: '507f1f77bcf86cd799439011',
    projectId: 1000,
    name: 'Project Alpha',
    description: 'Initial phase of the project',
    startDate: '2026-12-01',
    endDate: '2027-03-01'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Successfully delete a project by its numeric projectId
  it('should return 200 when the project is deleted', async () => {
    Project.findOneAndDelete.mockResolvedValue(mockProject);

    const response = await request(app).delete('/api/projects/1000');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Project deleted successfully.');
    expect(Project.findOneAndDelete).toHaveBeenCalledWith({ projectId: 1000 });
  });

  // Test 2: Return 404 when the project does not exist
  it('should return 404 when the project is not found', async () => {
    Project.findOneAndDelete.mockResolvedValue(null);

    const response = await request(app).delete('/api/projects/9999');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Project not found.');
    expect(Project.findOneAndDelete).toHaveBeenCalledWith({ projectId: 9999 });
  });

  // Test 3: Reject an invalid project ID
  it('should return 400 when the project ID is invalid', async () => {
    const response = await request(app).delete('/api/projects/abc');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid project ID.');
    expect(Project.findOneAndDelete).not.toHaveBeenCalled();
  });

  // Test 4: Return 500 when the database fails
  it('should return 500 when the database fails', async () => {
    Project.findOneAndDelete.mockRejectedValue(new Error('Database failure'));

    const response = await request(app).delete('/api/projects/1000');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database failure');
  });
});