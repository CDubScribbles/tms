/**
 * File: task-list.component.ts
 * Author: Clifford Smith
 * Date: 11/28/2026
 * Description: Component that lists all tasks (Sprint 1, Student C, T5).
 */

import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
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
  imports: [DatePipe],
  template: `
    <h1>Tasks</h1>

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
          </tr>
        </thead>
        <tbody>
          @for (task of tasks; track task._id) {
            <tr>
              <td>{{ task.title }}</td>
              <td>{{ task.status }}</td>
              <td>{{ task.priority }}</td>
              <td>{{ task.dueDate ? (task.dueDate | date: 'mediumDate') : '' }}</td>
              <td>{{ task.projectId }}</td>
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
