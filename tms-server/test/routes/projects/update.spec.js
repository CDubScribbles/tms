/**
 * File: update.spec.js
 * Author: Darwin Pena Cabrera
 * Date: 12/17/2026
 * Description: Unit tests for the Update Project API
 *              (Sprint 4, Student A).
 */

const request = require('supertest');

// Mock the Project model to avoid connecting to MongoDB.
jest.mock('../../../src/models/project', () => {
  const MockProject = jest.fn();

  MockProject.findOne = jest.fn();
  MockProject.prototype.save = jest.fn();

  return MockProject;
});

const Project = require('../../../src/models/project');
const app = require('../../../src/app');

describe('PUT /api/projects/:projectId', () => {
  const existingProject = {
    projectId: 1002,
    name: 'Project Gamma',
    description: 'Original description',
    startDate: new Date('2026-12-13'),
    endDate: new Date('2027-01-13'),
    save: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();

    Project.findOne.mockResolvedValue({
      ...existingProject,
      save: jest.fn()
    });
  });

  // Test 1: Update an existing project successfully
  it('should return 200 when a project is updated', async () => {
    const updatedData = {
      name: 'Project Gamma Updated',
      description: 'Updated description'
    };

    const project = {
      ...existingProject,
      save: jest.fn().mockImplementation(async function () {
        return {
          projectId: this.projectId,
          name: this.name,
          description: this.description,
          startDate: this.startDate,
          endDate: this.endDate
        };
      })
    };

    Project.findOne.mockResolvedValue(project);

    const response = await request(app)
      .put('/api/projects/1002')
      .send(updatedData);

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Project Gamma Updated');
    expect(response.body.description).toBe('Updated description');
    expect(Project.findOne).toHaveBeenCalledWith({ projectId: 1002 });
    expect(project.save).toHaveBeenCalledTimes(1);
  });

  // Test 2: Reject an empty project name
  it('should return 400 when the project name is empty', async () => {
    const project = {
      ...existingProject,
      save: jest.fn()
    };

    Project.findOne.mockResolvedValue(project);

    const response = await request(app)
      .put('/api/projects/1002')
      .send({ name: '   ' });

    expect(response.status).toBe(400);
    expect(project.save).not.toHaveBeenCalled();
  });

  // Test 3: Return 404 when the project does not exist
  it('should return 404 when the project is not found', async () => {
    Project.findOne.mockResolvedValue(null);

    const response = await request(app)
      .put('/api/projects/9999')
      .send({ name: 'Updated Project' });

    expect(response.status).toBe(404);
    expect(Project.findOne).toHaveBeenCalledWith({ projectId: 9999 });
  });

  // Test 4: Reject an invalid project ID
  it('should return 400 when the project ID is invalid', async () => {
    const response = await request(app)
      .put('/api/projects/invalid')
      .send({ name: 'Updated Project' });

    expect(response.status).toBe(400);
    expect(Project.findOne).not.toHaveBeenCalled();
  });
});