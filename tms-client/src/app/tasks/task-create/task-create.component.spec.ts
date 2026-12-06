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
import { TaskCreateComponent } from './task-create.component';

describe('TaskCreateComponent', () => {
  let component: TaskCreateComponent;
  let fixture: ComponentFixture<TaskCreateComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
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
});