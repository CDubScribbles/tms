
/**
 * File: task-delete.component.spec.ts
 * Author: Boyd Vigness
 * Date: 12/06/2026
 * Description: Unit tests for deleting a task by ID.
 */

// Sprint 2, Student B: Unit tests for the Delete Task component.

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { TaskDeleteComponent } from './task-delete.component';
import { environment } from '../../../environments/environment';

describe('TaskDeleteComponent', () => {
  let component: TaskDeleteComponent;
  let fixture: ComponentFixture<TaskDeleteComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskDeleteComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskDeleteComponent);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should delete a task successfully', () => {
    const taskId = '507f1f77bcf86cd799439011';

    component.taskId = taskId;
    component.onSubmit();

    expect(component.showConfirmation).toBeTrue();

    component.confirmDelete();

    const request = httpTestingController.expectOne(
      `${environment.apiBaseUrl}/api/tasks/${taskId}`
    );

    expect(request.request.method).toBe('DELETE');

    request.flush({ message: 'Task deleted successfully.' });

    expect(component.successMessage).toBe('Task deleted successfully!');
    expect(component.taskId).toBe('');
    expect(component.showConfirmation).toBeFalse();
  });

  it('should reject an invalid task ID', () => {
    component.taskId = 'invalid-id';

    component.onSubmit();

    expect(component.errorMessage).toBe('Invalid task ID.');
    expect(component.showConfirmation).toBeFalse();

    httpTestingController.expectNone(
      `${environment.apiBaseUrl}/api/tasks/invalid-id`
    );
  });

  it('should display an error when the task cannot be deleted', () => {
    const taskId = '507f1f77bcf86cd799439011';

    component.taskId = taskId;
    component.onSubmit();
    component.confirmDelete();

    const request = httpTestingController.expectOne(
      `${environment.apiBaseUrl}/api/tasks/${taskId}`
    );

    request.flush(
      { message: 'Task not found.' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(component.errorMessage).toBe('Unable to delete the task.');
    expect(component.isDeleting).toBeFalse();
  });
});
