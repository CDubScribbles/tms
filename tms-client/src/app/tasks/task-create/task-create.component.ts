/**
 * File: task-create.component.ts
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: Component for creating tasks.
 */

import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Create Task</h1>

    <form [formGroup]="taskForm" (ngSubmit)="onSubmit()">
      <div>
        <label for="title">Title</label>
        <input id="title" type="text" formControlName="title" />
      </div>

      <div>
        <label for="description">Description</label>
        <textarea id="description" formControlName="description"></textarea>
      </div>

      <div>
        <label for="status">Status</label>
        <select id="status" formControlName="status">
          <option value="">Select Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div>
        <label for="priority">Priority</label>
        <select id="priority" formControlName="priority">
          <option value="">Select Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      <div>
        <label for="dueDate">Due Date</label>
        <input id="dueDate" type="date" formControlName="dueDate" />
      </div>

      <div>
        <label for="projectId">Project ID</label>
        <input id="projectId" type="number" formControlName="projectId" />
      </div>

      <button type="submit" [disabled]="taskForm.invalid">
        Create Task
      </button>
    </form>

    @if (successMessage) {
      <p>{{ successMessage }}</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }
  `,
  styles: ``
})
export class TaskCreateComponent {
  private formBuilder = inject(FormBuilder);
  private http = inject(HttpClient);

  successMessage = '';
  errorMessage = '';

  taskForm = this.formBuilder.group({
    title: ['', [Validators.required, Validators.minLength(1)]],
    description: [''],
    status: ['', Validators.required],
    priority: ['', Validators.required],
    dueDate: [''],
    projectId: [null as number | null, [Validators.required, Validators.min(1)]]
  });

  onSubmit(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    const formValue = this.taskForm.getRawValue();

    const task = {
      title: formValue.title?.trim(),
      description: formValue.description ?? '',
      status: formValue.status,
      priority: formValue.priority,
      projectId: formValue.projectId,
      ...(formValue.dueDate ? { dueDate: formValue.dueDate } : {})
    };

    this.http.post(`${environment.apiBaseUrl}/api/tasks`, task).subscribe({
      next: () => {
        this.successMessage = 'Task created successfully!';
        this.taskForm.reset();
      },
      error: () => {
        this.errorMessage = 'Unable to create the task.';
      }
    });
  }
}