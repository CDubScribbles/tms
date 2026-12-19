/**
 * File: search.spec.js
 * Author: Clifford Smith
 * Date: 12/19/2026
 * Description: Unit tests for the Search Projects API (Sprint 4, Student C).
 */

const request = require('supertest');

// Sprint 4, Student C: mock the Project model so no MongoDB connection is needed.
jest.mock('../../../src/models/project', () => ({
  find: jest.fn()
}));

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('GET /api/projects/search', () => {
  const mockProjects = [
    {
      _id: 'project1',
      projectId: 1000,
      name: 'Project Alpha',
      description: 'Initial phase of the project',
      startDate: '2021-01-01T00:00:00.000Z',
      endDate: '2021-06-01T00:00:00.000Z'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: the name is turned into a partial, case-insensitive query and matching projects come back with 200.
  // This also proves /search is registered before /:projectId (otherwise it would return 400 "Invalid project ID.").
  it('should return 200 and the matching projects for a name search', async () => {
    Project.find.mockResolvedValue(mockProjects);

    const response = await request(app)
      .get('/api/projects/search')
      .query({ name: 'alp' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockProjects);
    expect(Project.find).toHaveBeenCalledWith({
      name: { $regex: 'alp', $options: 'i' }
    });
  });

  // Test 2: no matches is not an error
  it('should return 200 and an empty array when nothing matches', async () => {
    Project.find.mockResolvedValue([]);

    const response = await request(app)
      .get('/api/projects/search')
      .query({ name: 'zzz' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Test 3: a missing name is rejected before the database is touched
  it('should return 400 when no name is provided', async () => {
    const response = await request(app).get('/api/projects/search');

    expect(response.status).toBe(400);
    expect(response.body.type).toBe('error');
    expect(response.body.message).toBe('Provide a project name to search.');
    expect(Project.find).not.toHaveBeenCalled();
  });

  // Test 4: a blank name (spaces only) is treated the same as a missing name
  it('should return 400 when the name is only spaces', async () => {
    const response = await request(app)
      .get('/api/projects/search')
      .query({ name: '   ' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Provide a project name to search.');
    expect(Project.find).not.toHaveBeenCalled();
  });

  // Test 5: regex characters in the name are searched as plain text
  it('should escape regex characters in the name', async () => {
    Project.find.mockResolvedValue([]);

    await request(app).get('/api/projects/search').query({ name: 'a.b(c' });

    expect(Project.find).toHaveBeenCalledWith({
      name: { $regex: 'a\\.b\\(c', $options: 'i' }
    });
  });

  // Test 6: a database failure becomes a 500 from the shared error handler
  it('should return 500 when the database call fails', async () => {
    Project.find.mockRejectedValue(new Error('Database error'));

    const response = await request(app)
      .get('/api/projects/search')
      .query({ name: 'alp' });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database error');
  });
});
