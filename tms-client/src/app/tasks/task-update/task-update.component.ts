/**
 * File: task-update.component.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/06/2026
 * Description: Component for updating existing tasks.
 *
 * Week 8 fix (Clifford Smith, 12/12/2026): the success message paragraph now has class="message-success"
 * so styles.css can show it as a green box (it was unstyled plain text).
 * Week 8 fix (error handling): when the API answers 409 on save (a task with this title already exists),
 * show the API's own message instead of the generic "Unable to update the task."
 */

import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';

interface Task {
  _id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  projectId: number;
}

@Component({
  selector: 'app-task-update',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Update Task</h1>

    @if (isLoading) {
      <p>Loading task...</p>
    }

    @if (!isLoading && taskFound) {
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

        <button type="submit" [disabled]="taskForm.invalid || isSaving">
          {{ isSaving ? 'Saving...' : 'Update Task' }}
        </button>
      </form>
    }

    @if (successMessage) {
      <!-- Week 8 fix: class lets styles.css show this as a green success box -->
      <p class="message-success">{{ successMessage }}</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }
  `,
  styles: ``
})
export class TaskUpdateComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);

  taskId = '';
  isLoading = true;
  isSaving = false;
  taskFound = false;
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

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id') ?? '';

    if (!/^[0-9a-fA-F]{24}$/.test(this.taskId)) {
      this.isLoading = false;
      this.errorMessage = 'Invalid task ID.';
      return;
    }

    this.loadTask();
  }

  loadTask(): void {
    this.isLoading = true;
    this.taskFound = false;
    this.errorMessage = '';

    this.http.get<Task>(`${environment.apiBaseUrl}/api/tasks/${this.taskId}`).subscribe({
      next: (task) => {
        this.taskForm.patchValue({
          title: task.title,
          description: task.description ?? '',
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate ? task.dueDate.substring(0, 10) : '',
          projectId: task.projectId
        });

        this.taskFound = true;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load the task.';
        this.isLoading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.invalid || !this.taskFound || this.isSaving) {
      this.taskForm.markAllAsTouched();
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';
    this.isSaving = true;

    const formValue = this.taskForm.getRawValue();

    const updatedTask = {
      title: formValue.title?.trim(),
      description: formValue.description ?? '',
      status: formValue.status,
      priority: formValue.priority,
      projectId: formValue.projectId,
      ...(formValue.dueDate ? { dueDate: formValue.dueDate } : {})
    };

    this.http.put(`${environment.apiBaseUrl}/api/tasks/${this.taskId}`, updatedTask).subscribe({
      next: () => {
        this.successMessage = 'Task updated successfully!';
        this.isSaving = false;
      },
      // Week 8 fix: the error callback now receives the error so a 409 duplicate-title message can be shown
      error: (error) => {
        this.errorMessage =
          error.status === 409 && error.error?.message
            ? error.error.message
            : 'Unable to update the task.';
        this.isSaving = false;
      }
    });
  }
}