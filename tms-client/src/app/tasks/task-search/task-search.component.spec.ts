/**
 * File: task-search.component.spec.ts
 * Author: Clifford Smith
 * Date: 12/06/2026
 * Description: Unit tests for the Search Tasks component (Sprint 2, Student C).
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { TaskSearchComponent } from './task-search.component';
import { Task } from '../task-list/task-list.component';
import { environment } from '../../../environments/environment';

describe('TaskSearchComponent', () => {
  let fixture: ComponentFixture<TaskSearchComponent>;
  let component: TaskSearchComponent;
  let httpMock: HttpTestingController;

  const url = `${environment.apiBaseUrl}/api/tasks/search`;

  const mockTasks: Task[] = [
    { _id: 'task1', title: 'Complete project documentation', status: 'Pending', priority: 'High', projectId: 1000 },
    { _id: 'task2', title: 'Update documentation links', status: 'Pending', priority: 'Low', projectId: 1000 }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskSearchComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(TaskSearchComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify(); // no unexpected requests left over
  });

  // Test 1: submitting the form sends only the filled-in filters and shows one row per match
  it('should send the filled-in filters and show one row per matching task', () => {
    component.searchForm.patchValue({ title: 'doc', status: 'Pending' });
    fixture.nativeElement.querySelector('button[type="submit"]').click();

    // The URL carries query parameters, so match on the base URL
    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('title')).toBe('doc');
    expect(req.request.params.get('status')).toBe('Pending');
    expect(req.request.params.has('priority')).toBeFalse();
    req.flush(mockTasks);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Complete project documentation');
  });

  // Test 2: a search with no matches shows a friendly message
  it('should show a message when no tasks match', () => {
    component.searchForm.patchValue({ title: 'zzz' });
    component.search();

    httpMock.expectOne((r) => r.url === url).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No tasks match your search.');
  });

  // Test 3: a failed request shows an error message
  it('should show an error message when the request fails', () => {
    component.searchForm.patchValue({ title: 'doc' });
    component.search();

    httpMock
      .expectOne((r) => r.url === url)
      .flush('Server error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Unable to search tasks.');
  });

  // Test 4: an empty form is stopped in the browser and sends no request
  it('should ask for a search value and send no request when the form is empty', () => {
    component.search();
    fixture.detectChanges();

    httpMock.expectNone((r) => r.url === url);
    const alert = fixture.nativeElement.querySelector('[role="alert"]');
    expect(alert.textContent).toContain('Enter at least one search value.');
  });
});
