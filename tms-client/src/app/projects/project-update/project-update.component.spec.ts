/**
 * File: project-update.component.spec.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/17/2026
 * Description: Unit tests for the Update Project component
 *              (Sprint 4, Student A).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ProjectUpdateComponent } from './project-update.component';

describe('ProjectUpdateComponent', () => {
  let component: ProjectUpdateComponent;
  let fixture: ComponentFixture<ProjectUpdateComponent>;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiBaseUrl}/api/projects/1002`;

  const existingProject = {
    projectId: 1002,
    name: 'Project Gamma',
    description: 'Original description',
    startDate: '2026-12-13T00:00:00.000Z',
    endDate: '2027-01-13T00:00:00.000Z'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectUpdateComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectUpdateComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1: Component initialization
  it('should create the component', () => {
    expect(component).toBeTruthy();
    expect(component.projectLoaded).toBeFalse();
    expect(component.projectForm).toBeTruthy();
  });

  // Test 2: Load an existing project
  it('should retrieve a project and populate the form', () => {
    component.loadProject('1002');

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush(existingProject);

    expect(component.projectLoaded).toBeTrue();
    expect(component.loadedProjectId).toBe(1002);
    expect(component.projectForm.value.name).toBe('Project Gamma');
    expect(component.projectForm.value.startDate).toBe('2026-12-13');
  });

  // Test 3: Successfully update a project
  it('should submit changes and display a success message', () => {
    component.loadProject('1002');
    httpMock.expectOne(apiUrl).flush(existingProject);

    component.projectForm.patchValue({
      name: 'Project Gamma Updated',
      description: 'Updated description'
    });

    component.onSubmit();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body.name).toBe('Project Gamma Updated');
    expect(request.request.body.description).toBe('Updated description');

    request.flush({
      ...existingProject,
      name: 'Project Gamma Updated',
      description: 'Updated description'
    });

    expect(component.successMessage).toBe(
      'Project updated successfully!'
    );
  });

  // Test 4: Reject an invalid date range
  it('should reject an end date before the start date', () => {
    component.loadProject('1002');
    httpMock.expectOne(apiUrl).flush(existingProject);

    component.projectForm.patchValue({
      endDate: '2026-12-01'
    });

    expect(
      component.projectForm.hasError('invalidDateRange')
    ).toBeTrue();

    component.onSubmit();

    httpMock.expectNone(apiUrl);
  });

  // Test 5: Handle a project that does not exist
  it('should display an error when the project is not found', () => {
    component.loadProject('9999');

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/9999`
    );

    request.flush(
      { message: 'Project not found.' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(component.projectLoaded).toBeFalse();
    expect(component.errorMessage).toBe('Project not found.');
  });
});