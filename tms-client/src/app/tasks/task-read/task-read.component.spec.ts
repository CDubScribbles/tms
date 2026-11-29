/**
 * File: task-read.component.spec.ts
 * Author: Boyd Vigness
 * Date: 11/29/2026
 * Description: Unit tests for the Read Task by ID component (Sprint 1, Student B).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { TaskReadComponent } from './task-read.component';
import { environment } from '../../../environments/environment';

describe('TaskReadComponent', () => {
  let fixture: ComponentFixture<TaskReadComponent>;
  let httpMock: HttpTestingController;

  const taskId = '507f1f77bcf86cd799439011';
  const url = `${environment.apiBaseUrl}/api/tasks/${taskId}`;

  const mockTask = {
    _id: taskId,
    title: 'Complete Assignment',
    description: 'Finish the project assignment',
    status: 'Pending' as const,
    priority: 'High' as const,
    projectId: 1000
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskReadComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskReadComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  // Test 1: successfully retrieves and displays a task
  it('should retrieve and display a task by ID', () => {
    fixture.componentInstance.taskId = taskId;
    fixture.componentInstance.readTask();

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');

    req.flush(mockTask);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Complete Assignment');
    expect(fixture.nativeElement.textContent).toContain('Pending');
    expect(fixture.nativeElement.textContent).toContain('High');
  });

  // Test 2: displays a message when the task is not found
  it('should show a message when the task is not found', () => {
    fixture.componentInstance.taskId = taskId;
    fixture.componentInstance.readTask();

    httpMock.expectOne(url).flush(
      { message: 'Task not found.' },
      { status: 404, statusText: 'Not Found' }
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Task not found.');
  });

  // Test 3: displays an error when the task ID is invalid
  it('should show an error when the task ID is invalid', () => {
    fixture.componentInstance.taskId = 'invalid-id';
    fixture.componentInstance.readTask();

    const req = httpMock.expectOne(
      `${environment.apiBaseUrl}/api/tasks/invalid-id`
    );
    expect(req.request.method).toBe('GET');

    req.flush(
      { message: 'Invalid task ID.' },
      { status: 400, statusText: 'Bad Request' }
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Invalid task ID.');
  });

  // Test 4: displays an error when the request fails unexpectedly
  it('should show an error when the request fails', () => {
    fixture.componentInstance.taskId = taskId;
    fixture.componentInstance.readTask();

    httpMock.expectOne(url).flush(
      'Server error',
      { status: 500, statusText: 'Server Error' }
    );
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Unable to retrieve task.'
    );
  });
});
