/**
 * File: task-list.component.spec.ts
 * Author: Clifford Smith
 * Date: 11/28/2026
 * Description: Unit tests for the List Tasks component (Sprint 1, Student C, T5).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { TaskListComponent, Task } from './task-list.component';
import { environment } from '../../../environments/environment';

describe('TaskListComponent', () => {
  let fixture: ComponentFixture<TaskListComponent>;
  let httpMock: HttpTestingController;

  const url = `${environment.apiBaseUrl}/api/tasks`;

  const mockTasks: Task[] = [
    { _id: 'task1', title: 'Write the TDD', status: 'Completed', priority: 'High', projectId: 1000 },
    { _id: 'task2', title: 'Build the list API', status: 'In Progress', priority: 'Medium', projectId: 1000 }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskListComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges(); // runs ngOnInit, which sends the GET request
  });

  afterEach(() => {
    httpMock.verify(); // no unexpected requests left over
  });

  // Test 1: requests the list and shows one row per task
  it('should request all tasks and show one row per task', () => {
    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    req.flush(mockTasks);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Write the TDD');
  });

  // Test 2: an empty list shows a friendly message
  it('should show a message when there are no tasks', () => {
    httpMock.expectOne(url).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No tasks found.');
  });

  // Test 3: a failed request shows an error message
  it('should show an error message when the request fails', () => {
    httpMock.expectOne(url).flush('Server error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Unable to load tasks.');
  });
});
