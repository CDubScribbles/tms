/**
 * File: project-create.component.spec.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/13/2026
 * Description: Unit tests for the Create Project component
 *              (Sprint 3, Student A).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ProjectCreateComponent } from './project-create.component';

describe('ProjectCreateComponent', () => {
  let component: ProjectCreateComponent;
  let fixture: ComponentFixture<ProjectCreateComponent>;
  let httpMock: HttpTestingController;

  const apiUrl = `${environment.apiBaseUrl}/api/projects`;

  const validProject = {
    projectId: 1002,
    name: 'Project Gamma',
    description: 'Sprint 3 project',
    startDate: '2026-12-13',
    endDate: '2027-01-13'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCreateComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCreateComponent);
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
    expect(component.projectForm).toBeTruthy();
  });

  // Test 2: Required field validation
  it('should reject a form with missing required fields', () => {
    expect(component.projectForm.invalid).toBeTrue();

    component.onSubmit();

    httpMock.expectNone(apiUrl);
  });

  // Test 3: Date range validation
  it('should reject an end date before the start date', () => {
    component.projectForm.patchValue({
      ...validProject,
      endDate: '2026-12-01'
    });

    expect(component.projectForm.hasError('invalidDateRange')).toBeTrue();

    component.onSubmit();

    httpMock.expectNone(apiUrl);
  });

  // Test 4: Successful project creation
  it('should submit a valid project and display a success message', () => {
    component.projectForm.patchValue(validProject);

    expect(component.projectForm.valid).toBeTrue();

    component.onSubmit();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(validProject);

    request.flush({
      _id: '507f1f77bcf86cd799439011',
      ...validProject
    });

    expect(component.successMessage).toBe(
      'Project created successfully!'
    );
    expect(component.projectForm.value.name).toBeFalsy();
  });

  // Test 5: Duplicate project ID
  it('should display the API message when the project ID already exists', () => {
    component.projectForm.patchValue(validProject);

    component.onSubmit();

    httpMock.expectOne(apiUrl).flush(
      { message: 'A project with this ID already exists.' },
      { status: 409, statusText: 'Conflict' }
    );

    expect(component.errorMessage).toBe(
      'A project with this ID already exists.'
    );
    expect(component.successMessage).toBe('');
  });

  // Test 6: Clear Form functionality
  it('should reset the form and messages when Clear Form is used', () => {
    component.projectForm.patchValue(validProject);
    component.errorMessage = 'Previous error';

    component.clearForm();

    expect(component.projectForm.value.name).toBeFalsy();
    expect(component.projectForm.invalid).toBeTrue();
    expect(component.errorMessage).toBe('');
    expect(component.successMessage).toBe('');
  });
});