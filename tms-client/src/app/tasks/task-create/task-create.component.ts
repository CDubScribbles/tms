/**
 * File: task-create.component.ts
 * Author: Darwin Pena Cabrera
 * Date: 11/28/2026
 * Description: Component for creating tasks.
 *
 * Week 8 fix (Clifford Smith, 12/12/2026): the success message paragraph now has class="message-success"
 * so styles.css can show it as a green box (it was unstyled plain text).
 * Week 8 fix (error handling): when the API answers 409 (a task with this title already exists),
 * show the API's own message instead of the generic "Unable to create the task."
 * Week 8 fix (keep unsaved input): the form is now saved to sessionStorage as the user types, restored when
 * the page is opened again (for example after checking an ID on All Tasks), and cleared after a successful
 * create or when the user clicks the new Clear Form button.
 */

import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// Week 8 fix: sessionStorage key for the unsaved Create Task form (exported so the unit tests use the same key)
export const CREATE_TASK_DRAFT_KEY = 'tms-create-task-draft';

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

      <!-- Week 8 fix: lets the user throw away the saved draft on purpose -->
      <button type="button" class="secondary" (click)="clearForm()">
        Clear Form
      </button>
    </form>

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

  // Week 8 fix: restore any saved draft when the page opens, then save the form after every change
  constructor() {
    const draft = this.readDraft();
    if (draft) {
      this.taskForm.patchValue(draft);
    }
    this.taskForm.valueChanges.subscribe(() => this.saveDraft());
  }

  // Week 8 fix: empties the form and removes the saved draft
  clearForm(): void {
    this.taskForm.reset();
    this.clearDraft();
    this.successMessage = '';
    this.errorMessage = '';
  }

  // Week 8 fix: sessionStorage can be unavailable (for example in a locked-down browser), so every
  // storage call is wrapped in try/catch and the form simply works without a draft if it fails.
  private saveDraft(): void {
    try {
      sessionStorage.setItem(CREATE_TASK_DRAFT_KEY, JSON.stringify(this.taskForm.getRawValue()));
    } catch {
      // ignore: the draft just will not be saved
    }
  }

  private readDraft(): Record<string, unknown> | null {
    try {
      const saved = sessionStorage.getItem(CREATE_TASK_DRAFT_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  private clearDraft(): void {
    try {
      sessionStorage.removeItem(CREATE_TASK_DRAFT_KEY);
    } catch {
      // ignore
    }
  }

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
        // Week 8 fix: reset() triggers a save of the empty form, so remove the draft after it
        this.clearDraft();
      },
      // Week 8 fix: the error callback now receives the error so a 409 duplicate-title message can be shown
      error: (error) => {
        this.errorMessage =
          error.status === 409 && error.error?.message
            ? error.error.message
            : 'Unable to create the task.';
      }
    });
  }
}