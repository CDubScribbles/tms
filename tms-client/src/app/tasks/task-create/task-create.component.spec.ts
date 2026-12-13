/**
 * File: task-create.component.spec.ts
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: Unit tests for the Create Task component.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
// Week 8 fix: CREATE_TASK_DRAFT_KEY imported for the draft tests
import { TaskCreateComponent, CREATE_TASK_DRAFT_KEY } from './task-create.component';

describe('TaskCreateComponent', () => {
  let component: TaskCreateComponent;
  let fixture: ComponentFixture<TaskCreateComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    // Week 8 fix: sessionStorage outlives a single test, so start each test with no saved draft
    sessionStorage.removeItem(CREATE_TASK_DRAFT_KEY);

    await TestBed.configureTestingModule({
      imports: [TaskCreateComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskCreateComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.removeItem(CREATE_TASK_DRAFT_KEY); // Week 8 fix: leave no draft behind
  });

  /**
   * Test 1: Component Initialization
   * Verifies that the Create Task component initializes
   * successfully and creates the reactive form.
   */
  it('should create the component', () => {
    expect(component).toBeTruthy();
    expect(component.taskForm).toBeTruthy();
  });

  /**
   * Test 2: Required Field Validation
   * Verifies that the form is invalid when required
   * fields are missing and prevents submission.
   */
  it('should reject a form with missing required fields', () => {
    expect(component.taskForm.invalid).toBeTrue();

    component.onSubmit();

    expect(component.taskForm.invalid).toBeTrue();
    httpMock.expectNone(`${environment.apiBaseUrl}/api/tasks`);
  });

  /**
   * Test 3: Successful Task Submission
   * Verifies that a valid form sends a POST request
   * with the correct task data and displays a success message.
   */
  it('should submit a valid task and display success message', () => {
    const validTask = {
      title: 'Complete WEB450 Assignment',
      description: 'Finish the Angular component',
      status: 'Pending',
      priority: 'High',
      projectId: 1
    };

    component.taskForm.patchValue(validTask);

    expect(component.taskForm.valid).toBeTrue();

    component.onSubmit();

    const request = httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks`);

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(validTask);

    request.flush({
      _id: 'task123',
      ...validTask
    });

    expect(component.successMessage).toBe(
      'Task created successfully!'
    );
  });

  /**
   * Test 4 (Week 8 fix): Duplicate title
   * Verifies that a 409 response from the API shows the API's own message.
   */
  it('should show the API message when the task title already exists', () => {
    component.taskForm.patchValue({
      title: 'Complete WEB450 Assignment',
      description: '',
      status: 'Pending',
      priority: 'High',
      projectId: 1
    });

    component.onSubmit();

    httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks`).flush(
      { message: 'A task with this title already exists.' },
      { status: 409, statusText: 'Conflict' }
    );

    expect(component.errorMessage).toBe('A task with this title already exists.');
    expect(component.successMessage).toBe('');
  });

  /**
   * Test 5 (Week 8 fix): Draft is kept while the user is away
   * Verifies that what was typed is restored when the page is opened again,
   * which is what happens after leaving to check a task ID on All Tasks.
   */
  it('should restore unsaved input when the page is opened again', () => {
    component.taskForm.patchValue({ title: 'Half-finished task', projectId: 7 });

    // Opening the page again creates a brand-new component
    const reopened = TestBed.createComponent(TaskCreateComponent).componentInstance;

    expect(reopened.taskForm.value.title).toBe('Half-finished task');
    expect(reopened.taskForm.value.projectId).toBe(7);
  });

  /**
   * Test 6 (Week 8 fix): Draft is removed after a successful create
   */
  it('should clear the saved draft after a task is created', () => {
    component.taskForm.patchValue({
      title: 'Task to save',
      description: '',
      status: 'Pending',
      priority: 'High',
      projectId: 1
    });
    expect(sessionStorage.getItem(CREATE_TASK_DRAFT_KEY)).not.toBeNull();

    component.onSubmit();
    httpMock.expectOne(`${environment.apiBaseUrl}/api/tasks`).flush({ _id: 'task123' });

    expect(sessionStorage.getItem(CREATE_TASK_DRAFT_KEY)).toBeNull();
  });

  /**
   * Test 7 (Week 8 fix): Clear Form button
   */
  it('should empty the form and remove the draft when Clear Form is used', () => {
    component.taskForm.patchValue({ title: 'Throw me away' });

    component.clearForm();

    expect(component.taskForm.value.title).toBeFalsy();
    expect(sessionStorage.getItem(CREATE_TASK_DRAFT_KEY)).toBeNull();
  });

  /**
   * Test 8 (Week 8 fix): A damaged draft must not break the page
   */
  it('should ignore a draft that cannot be read', () => {
    sessionStorage.setItem(CREATE_TASK_DRAFT_KEY, '{not valid json');

    const fresh = TestBed.createComponent(TaskCreateComponent).componentInstance;

    expect(fresh).toBeTruthy();
    expect(fresh.taskForm.value.title).toBeFalsy();
  });
});
