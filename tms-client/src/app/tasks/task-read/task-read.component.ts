
/**
 * File: task-read.component.ts
 * Author: Boyd Vigness
 * Date: 11/29/2026
 * Description: Component for reading a task by ID.
 */

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Task {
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
  selector: 'app-task-read',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <h1>Read Task by ID</h1>

    <form (ngSubmit)="readTask()">
      <label for="taskId">Task ID:</label>
      <input
        id="taskId"
        name="taskId"
        type="text"
        [(ngModel)]="taskId"
        required
      />
      <button type="submit">Find Task</button>
    </form>

    @if (loading) {
      <p>Loading task...</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }

    @if (task) {
      <h2>{{ task.title }}</h2>
      <p><strong>Description:</strong> {{ task.description || 'None' }}</p>
      <p><strong>Status:</strong> {{ task.status }}</p>
      <p><strong>Priority:</strong> {{ task.priority }}</p>
      <p><strong>Due Date:</strong>
        <!-- Sprint 3 integration: 'UTC' keeps the due date as entered (stored at midnight UTC; local time showed the day before in US time zones) -->
        {{ task.dueDate ? (task.dueDate | date: 'mediumDate' : 'UTC') : 'None' }}
      </p>
      <p><strong>Project ID:</strong> {{ task.projectId }}</p>
      <p><strong>Task ID:</strong> {{ task._id }}</p>
    }
  `,
  styles: ``
})
export class TaskReadComponent {
  private http = inject(HttpClient);

  taskId = '';
  task: Task | null = null;
  loading = false;
  errorMessage = '';

  // Retrieve a task using its ID
  readTask(): void {
    const id = this.taskId.trim();

    if (!id) {
      this.task = null;
      this.errorMessage = 'Please enter a task ID.';
      return;
    }

    this.loading = true;
    this.task = null;
    this.errorMessage = '';

    this.http.get<Task>(`${environment.apiBaseUrl}/api/tasks/${id}`).subscribe({
      next: (task) => {
        this.task = task;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;

        if (error.status === 404) {
          this.errorMessage = 'Task not found.';
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid task ID.';
        } else {
          this.errorMessage = 'Unable to retrieve task.';
        }
      }
    });
  }
}
