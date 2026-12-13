
/**
 * File: project-read.component.spec.ts
 * Author: Boyd Vigness
 * Date: 12/13/2026
 * Description: Unit tests for the Read Project component.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProjectReadComponent } from './project-read.component';
import { environment } from '../../../environments/environment';

describe('ProjectReadComponent', () => {
  let component: ProjectReadComponent;
  let fixture: ComponentFixture<ProjectReadComponent>;
  let httpMock: HttpTestingController;

  const mockProject = {
    _id: '507f1f77bcf86cd799439011',
    projectId: 1002,
    name: 'Project Gamma',
    description: 'New project for Sprint 3',
    startDate: '2026-12-13',
    endDate: '2027-01-13'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectReadComponent,
        HttpClientTestingModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectReadComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1: Successfully retrieve a project
  it('should retrieve a project by its numeric project ID', () => {
    component.projectId = '1002';
    component.readProject();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/1002`
    );

    expect(request.request.method).toBe('GET');

    request.flush(mockProject);

    expect(component.project).toEqual(mockProject);
    expect(component.loading).toBe(false);
    expect(component.errorMessage).toBe('');
  });

  // Test 2: Display an error when the project is not found
  it('should display an error when the project is not found', () => {
    component.projectId = '9999';
    component.readProject();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/9999`
    );

    request.flush(
      { message: 'Project not found.' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(component.project).toBeNull();
    expect(component.errorMessage).toBe('Project not found.');
    expect(component.loading).toBe(false);
  });

  // Test 3: Reject an invalid project ID
  it('should reject an invalid project ID', () => {
    component.projectId = 'abc';
    component.readProject();

    expect(component.errorMessage).toBe('Invalid project ID.');
    expect(component.loading).toBe(false);
    httpMock.expectNone(
      `${environment.apiBaseUrl}/api/projects/abc`
    );
  });

  // Test 4: Display an error when the server fails
  it('should display an error when the server fails', () => {
    component.projectId = '1002';
    component.readProject();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/1002`
    );

    request.flush(
      { message: 'Server error' },
      { status: 500, statusText: 'Internal Server Error' }
    );

    expect(component.project).toBeNull();
    expect(component.errorMessage).toBe('Unable to retrieve project.');
    expect(component.loading).toBe(false);
  });
});
