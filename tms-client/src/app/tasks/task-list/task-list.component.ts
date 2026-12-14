/**
 * File: task-list.component.ts
 * Author: Clifford Smith
 * Date: 11/28/2026
 * Description: Component that lists all tasks (Sprint 1, Student C, T5).
 *
 * Week 8 fix (Clifford Smith, 12/12/2026), so every page can be reached by clicking:
 *   1. Imported RouterLink.
 *   2. Added a "New Task" button and a Task ID column (the Read and Delete pages need an ID).
 *   3. Added an Actions column with an Edit link to the Update page (/tasks/update/:id).
 */

import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
// Week 8 fix: RouterLink for the New Task button and the Edit links
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// Shape of a task document returned by GET /api/tasks
export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  dueDate?: string;
  projectId: number;
  dateCreated?: string;
  dateModified?: string;
}

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <h1>Tasks</h1>

    <!-- Week 8 fix: shortcut to the Create page -->
    <p><a routerLink="/tasks/create" class="button">New Task</a></p>

    @if (loading) {
      <p>Loading tasks...</p>
    } @else if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    } @else if (tasks.length > 0) {
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th>Project ID</th>
            <!-- Week 8 fix: ID column and Actions column -->
            <th>Task ID</th>
            <th>Actions</th>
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
              <!-- Week 8 fix: show the ID (needed by Read and Delete) and link to the Update page -->
              <td><code>{{ task._id }}</code></td>
              <td><a [routerLink]="['/tasks/update', task._id]">Edit</a></td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p>No tasks found.</p>
    }
  `,
  styles: ``
})
export class TaskListComponent implements OnInit {
  private http = inject(HttpClient);

  tasks: Task[] = [];
  loading = true;
  errorMessage = '';

  // Load all tasks from the API when the component starts
  ngOnInit(): void {
    this.http.get<Task[]>(`${environment.apiBaseUrl}/api/tasks`).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load tasks.';
        this.loading = false;
      }
    });
  }
}
