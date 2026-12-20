/**
 * File: project-delete.component.spec.ts
 * Author: Boyd Vigness
 * Date: 12/19/2026
 * Description: Unit tests for the Delete Project component.
 *              (Sprint 4, Student B).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { ProjectDeleteComponent } from './project-delete.component';
import { environment } from '../../../environments/environment';

describe('ProjectDeleteComponent', () => {
  let component: ProjectDeleteComponent;
  let fixture: ComponentFixture<ProjectDeleteComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDeleteComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDeleteComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1: Successfully delete a project
  it('should delete a project successfully', () => {
    component.projectId = '1000';
    component.onSubmit();

    expect(component.showConfirmation).toBeTrue();

    component.confirmDelete();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/1000`
    );

    expect(request.request.method).toBe('DELETE');

    request.flush({ message: 'Project deleted successfully.' });

    expect(component.successMessage).toBe('Project deleted successfully!');
    expect(component.projectId).toBe('');
    expect(component.showConfirmation).toBeFalse();
    expect(component.isDeleting).toBeFalse();
  });

  // Test 2: Reject an invalid project ID
  it('should show an error when the project ID is invalid', () => {
    component.projectId = 'abc';

    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid project ID.');
    expect(component.showConfirmation).toBeFalse();
    httpMock.expectNone(
      `${environment.apiBaseUrl}/api/projects/abc`
    );
  });

  // Test 3: Show an error when the API request fails
  it('should show an error when the project cannot be deleted', () => {
    component.projectId = '1000';
    component.onSubmit();
    component.confirmDelete();

    const request = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/projects/1000`
    );

    request.flush(
      { message: 'Project not found.' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(component.errorMessage).toBe('Unable to delete the project.');
    expect(component.showConfirmation).toBeFalse();
    expect(component.isDeleting).toBeFalse();
  });
});
