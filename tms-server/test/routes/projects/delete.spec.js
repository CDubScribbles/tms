/**
 * File: delete.spec.js
 * Author: Boyd Vigness
 * Date: 12/19/2026
 * Description: Unit tests for the Delete Project API
 *              (Sprint 4, Student B).
 *
 * Sprint 4 integration (Clifford Smith, 12/20/2026): the route now also deletes the project's tasks,
 * so the Task model is mocked too, and three tests cover the task deletion.
 */

const request = require('supertest');

// Mock the Project model so no MongoDB connection is needed.
jest.mock('../../../src/models/project', () => ({
  findOneAndDelete: jest.fn()
}));

// Sprint 4 integration: mock the Task model for the same reason
jest.mock('../../../src/models/task', () => ({
  deleteMany: jest.fn()
}));

const Project = require('../../../src/models/project');
const Task = require('../../../src/models/task');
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
    // Sprint 4 integration: by default the project has no tasks to delete
    Task.deleteMany.mockResolvedValue({ deletedCount: 0 });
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

  // Sprint 4 integration, Test 5: delete the tasks that belong to the project
  it('should delete the tasks that belong to the project', async () => {
    Project.findOneAndDelete.mockResolvedValue(mockProject);
    Task.deleteMany.mockResolvedValue({ deletedCount: 3 });

    const response = await request(app).delete('/api/projects/1000');

    expect(response.status).toBe(200);
    expect(response.body.deletedTasks).toBe(3);
    expect(Task.deleteMany).toHaveBeenCalledWith({ projectId: 1000 });
  });

  // Sprint 4 integration, Test 6: do not touch any tasks when the project does not exist
  it('should not delete any tasks when the project is not found', async () => {
    Project.findOneAndDelete.mockResolvedValue(null);

    const response = await request(app).delete('/api/projects/9999');

    expect(response.status).toBe(404);
    expect(Task.deleteMany).not.toHaveBeenCalled();
  });

  // Sprint 4 integration, Test 7: return 500 when deleting the tasks fails
  it('should return 500 when deleting the tasks fails', async () => {
    Project.findOneAndDelete.mockResolvedValue(mockProject);
    Task.deleteMany.mockRejectedValue(new Error('Task delete failure'));

    const response = await request(app).delete('/api/projects/1000');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Task delete failure');
  });
});
