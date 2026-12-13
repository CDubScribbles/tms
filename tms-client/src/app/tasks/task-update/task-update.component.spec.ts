/**
 * File: task-update.component.spec.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/06/2026
 * Description: Unit tests for the Update Task component.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { environment } from '../../../environments/environment';
import { TaskUpdateComponent } from './task-update.component';

describe('TaskUpdateComponent', () => {
  let component: TaskUpdateComponent;
  let fixture: ComponentFixture<TaskUpdateComponent>;
  let httpMock: HttpTestingController;

  const taskId = '507f1f77bcf86cd799439011';

  const existingTask = {
    _id: taskId,
    title: 'Complete WEB450 Assignment',
    description: 'Finish Sprint 2',
    status: 'Pending',
    priority: 'High',
    dueDate: '2026-12-10T00:00:00.000Z',
    projectId: 1
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskUpdateComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: taskId })
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskUpdateComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    fixture.detectChanges();

    // Respond to the initial GET request made by ngOnInit.
    const request = httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks/${taskId}`);
    expect(request.request.method).toBe('GET');
    request.flush(existingTask);

    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  /**
   * Test 1: Component Initialization
   * Verifies that the component initializes successfully
   * and loads the existing task.
   */
  it('should create the component and load the task', () => {
    expect(component).toBeTruthy();
    expect(component.taskFound).toBeTrue();
    expect(component.isLoading).toBeFalse();
  });

  /**
   * Test 2: Populate Existing Task Data
   * Verifies that the form contains the task information
   * retrieved from the API.
   */
  it('should populate the form with existing task data', () => {
    expect(component.taskForm.value.title).toBe(existingTask.title);
    expect(component.taskForm.value.status).toBe(existingTask.status);
    expect(component.taskForm.value.priority).toBe(existingTask.priority);
    expect(component.taskForm.value.projectId).toBe(existingTask.projectId);
    expect(component.taskForm.value.dueDate).toBe('2026-12-10');
  });

  /**
   * Test 3: Required Field Validation
   * Verifies that an invalid form cannot be submitted.
   */
  it('should reject a form with missing required fields', () => {
    component.taskForm.patchValue({
      title: '',
      status: '',
      priority: ''
    });

    expect(component.taskForm.invalid).toBeTrue();

    component.onSubmit();

    httpMock.expectNone(`${environment.apiBaseUrl}/api/tasks/${taskId}`);
  });

  /**
   * Test 4: Successful Task Update
   * Verifies that a valid form sends a PUT request
   * and displays a success message.
   */
  it('should update a task and display success message', () => {
    component.taskForm.patchValue({
      title: 'Updated WEB450 Assignment',
      description: 'Completed Sprint 2',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2026-12-12',
      projectId: 1
    });

    expect(component.taskForm.valid).toBeTrue();

    component.onSubmit();

    const request = httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks/${taskId}`);

    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({
      title: 'Updated WEB450 Assignment',
      description: 'Completed Sprint 2',
      status: 'Completed',
      priority: 'Medium',
      dueDate: '2026-12-12',
      projectId: 1
    });

    request.flush({
      _id: taskId,
      ...request.request.body
    });

    expect(component.successMessage).toBe(
      'Task updated successfully!'
    );
    expect(component.isSaving).toBeFalse();
  });

  /**
   * Test 5 (Week 8 fix): Duplicate title
   * Verifies that a 409 response on save shows the API's own message and re-enables the button.
   */
  it('should show the API message when the new title already exists', () => {
    component.taskForm.patchValue({ title: 'A title that is already used' });

    component.onSubmit();

    httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks/${taskId}`).flush(
      { message: 'A task with this title already exists.' },
      { status: 409, statusText: 'Conflict' }
    );

    expect(component.errorMessage).toBe('A task with this title already exists.');
    expect(component.isSaving).toBeFalse();
  });
});
