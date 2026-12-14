/**
 * File: task-search.component.ts
 * Author: Clifford Smith
 * Date: 12/06/2026
 * Description: Component that searches tasks by title, status, priority and project ID
 *              (Sprint 2, Student C).
 */

import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
// Sprint 2, Student C: reuse the Task shape already exported by the list component
import { Task } from '../task-list/task-list.component';

@Component({
  selector: 'app-task-search',
  standalone: true,
  // Sprint 2, Student C: ReactiveFormsModule runs the search form, DatePipe formats due dates
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <h1>Search Tasks</h1>

    <form [formGroup]="searchForm" (ngSubmit)="search()">
      <label for="title">Title:</label>
      <input id="title" type="text" formControlName="title" />

      <label for="status">Status:</label>
      <select id="status" formControlName="status">
        <option value="">Any</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <label for="priority">Priority:</label>
      <select id="priority" formControlName="priority">
        <option value="">Any</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <label for="projectId">Project ID:</label>
      <input id="projectId" type="number" formControlName="projectId" />

      <button type="submit">Search</button>
    </form>

    @if (loading) {
      <p>Searching...</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }

    @if (searched) {
      @if (tasks.length > 0) {
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due Date</th>
              <th>Project ID</th>
            </tr>
          </thead>
          <tbody>
            @for (task of tasks; track task._id) {
              <tr>
                <td>{{ task.title }}</td>
                <td>{{ task.status }}</td>
                <td>{{ task.priority }}</td>
                <!-- Sprint 3 integration: 'UTC' keeps the due date as entered (stored at midnight UTC; local time showed the day before in US time zones) -->
                <td>{{ task.dueDate ? (task.dueDate | date: 'mediumDate' : 'UTC') : '' }}</td>
                <td>{{ task.projectId }}</td>
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <p>No tasks match your search.</p>
      }
    }
  `,
  styles: ``
})
export class TaskSearchComponent {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  // Sprint 2, Student C: one control per search filter; '' means "not used"
  searchForm = this.fb.group({
    title: [''],
    status: [''],
    priority: [''],
    projectId: ['']
  });

  tasks: Task[] = [];
  searched = false; // true only after a search has finished successfully
  loading = false;
  errorMessage = '';

  // Send the filled-in filters to GET /api/tasks/search
  search(): void {
    const { title, status, priority, projectId } = this.searchForm.value;

    // Add a query-string parameter only for filters the user actually filled in
    let params = new HttpParams();
    const titleText = String(title ?? '').trim();
    const projectText = String(projectId ?? '').trim();

    if (titleText) {
      params = params.set('title', titleText);
    }
    if (status) {
      params = params.set('status', status);
    }
    if (priority) {
      params = params.set('priority', priority);
    }
    if (projectText) {
      params = params.set('projectId', projectText);
    }

    // The API requires at least one value, so stop here instead of sending a request that will fail
    if (params.keys().length === 0) {
      this.tasks = [];
      this.searched = false;
      this.errorMessage = 'Enter at least one search value.';
      return;
    }

    this.loading = true;
    this.searched = false;
    this.errorMessage = '';

    this.http.get<Task[]>(`${environment.apiBaseUrl}/api/tasks/search`, { params }).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.searched = true;
        this.loading = false;
      },
      error: (error) => {
        this.tasks = [];
        this.loading = false;
        // A 400 carries a specific message from the API (for example, a bad projectId)
        this.errorMessage =
          error.status === 400 && error.error?.message
            ? error.error.message
            : 'Unable to search tasks.';
      }
    });
  }
}
