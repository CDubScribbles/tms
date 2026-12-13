/**
 * File: list.spec.js
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Unit tests for the List Projects API (Sprint 3, Student C).
 */

const request = require('supertest');

// Mock the Project model so no MongoDB connection is needed.
jest.mock('../../../src/models/project', () => ({
  find: jest.fn()
}));

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('GET /api/projects', () => {
  const mockProjects = [
    {
      _id: 'project1',
      projectId: 1000,
      name: 'Project Alpha',
      description: 'Initial phase of the project',
      startDate: '2021-01-01T00:00:00.000Z',
      endDate: '2021-06-01T00:00:00.000Z'
    },
    {
      _id: 'project2',
      projectId: 1001,
      name: 'Project Beta',
      description: '',
      startDate: '2021-07-01T00:00:00.000Z'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: returns every project with status 200
  it('should return 200 and an array of all projects', async () => {
    Project.find.mockResolvedValue(mockProjects);

    const response = await request(app).get('/api/projects');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockProjects);
    expect(Project.find).toHaveBeenCalledTimes(1);
  });

  // Test 2: an empty collection is not an error
  it('should return 200 and an empty array when there are no projects', async () => {
    Project.find.mockResolvedValue([]);

    const response = await request(app).get('/api/projects');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  // Test 3: a database failure is reported as a 500 error
  it('should return 500 when the database fails', async () => {
    Project.find.mockRejectedValue(new Error('Database failure'));

    const response = await request(app).get('/api/projects');

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Database failure');
  });
});
