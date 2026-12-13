
/**
 * File: task-delete.component.ts
 * Author: Boyd Vigness
 * Date: 12/06/2026
 * Description: Component for deleting a task by ID.
 *
 * Week 8 fix (Clifford Smith, 12/12/2026): the success message paragraph now has class="message-success"
 * so styles.css can show it as a green box (it was unstyled plain text).
 */

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-task-delete',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>Delete Task</h1>

    <form (ngSubmit)="onSubmit()">
      <div>
        <label for="taskId">Task ID</label>
        <input
          id="taskId"
          type="text"
          name="taskId"
          [(ngModel)]="taskId"
          required
        />
      </div>

      @if (!showConfirmation) {
        <button type="submit" [disabled]="isDeleting">
          Delete Task
        </button>
      }
    </form>

    @if (showConfirmation) {
      <div>
        <p>Are you sure you want to delete this task?</p>

        <button
          type="button"
          (click)="confirmDelete()"
          [disabled]="isDeleting"
        >
          {{ isDeleting ? 'Deleting...' : 'Confirm Delete' }}
        </button>

        <button
          type="button"
          (click)="cancelDelete()"
          [disabled]="isDeleting"
        >
          Cancel
        </button>
      </div>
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
export class TaskDeleteComponent {
  private http = inject(HttpClient);

  taskId = '';
  isDeleting = false;
  showConfirmation = false;
  successMessage = '';
  errorMessage = '';

  onSubmit(): void {
    const id = this.taskId.trim();

    // Check that the ID was entered
    if (!id) {
      this.errorMessage = 'Please enter a task ID.';
      this.successMessage = '';
      return;
    }

    // Check that the ID is a valid MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      this.errorMessage = 'Invalid task ID.';
      this.successMessage = '';
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    // Ask for confirmation before deleting the task
    this.showConfirmation = true;
  }

  confirmDelete(): void {
    if (!this.showConfirmation || this.isDeleting) {
      return;
    }

    const id = this.taskId.trim();

    this.isDeleting = true;
    this.errorMessage = '';

    // Send the DELETE request to the API
    this.http.delete(`${environment.apiBaseUrl}/api/tasks/${id}`).subscribe({
      next: () => {
        this.successMessage = 'Task deleted successfully!';
        this.taskId = '';
        this.showConfirmation = false;
        this.isDeleting = false;
      },
      error: () => {
        this.errorMessage = 'Unable to delete the task.';
        this.isDeleting = false;
        this.showConfirmation = false;
      }
    });
  }

  cancelDelete(): void {
    this.showConfirmation = false;
  }
}
