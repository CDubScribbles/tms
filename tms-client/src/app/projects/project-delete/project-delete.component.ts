/**
 * File: project-delete.component.ts
 * Author: Boyd Vigness
 * Date: 12/19/2026
 * Description: Component for deleting a project by ID.
 *
 * Sprint 4, Student B: Implement Delete Project component.
 * Sprint 4 integration (Clifford Smith, 12/20/2026): the confirmation question now says the project's tasks are deleted too.
 */

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-project-delete',
  standalone: true,
  imports: [FormsModule],
  template: `
    <h1>Delete Project</h1>

    <form (ngSubmit)="onSubmit()">
      <div>
        <label for="projectId">Project ID</label>
        <input
          id="projectId"
          type="text"
          name="projectId"
          [(ngModel)]="projectId"
          required
        />
      </div>

      @if (!showConfirmation) {
        <button type="submit" [disabled]="isDeleting">
          Delete Project
        </button>
      }
    </form>

    @if (showConfirmation) {
      <div>
        <p>Are you sure you want to delete this project and all of its tasks?</p>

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
      <p class="message-success">{{ successMessage }}</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }
  `,
  styles: ``
})
export class ProjectDeleteComponent {
  private http = inject(HttpClient);

  projectId = '';
  isDeleting = false;
  showConfirmation = false;
  successMessage = '';
  errorMessage = '';

  onSubmit(): void {
    const id = this.projectId.trim();

    // Check that the project ID was entered
    if (!id) {
      this.errorMessage = 'Please enter a project ID.';
      this.successMessage = '';
      return;
    }

    // Check that the ID is a valid numeric project ID
    if (!/^\d+$/.test(id)) {
      this.errorMessage = 'Invalid project ID.';
      this.successMessage = '';
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    // Ask for confirmation before deleting the project
    this.showConfirmation = true;
  }

  confirmDelete(): void {
    if (!this.showConfirmation || this.isDeleting) {
      return;
    }

    const id = this.projectId.trim();

    this.isDeleting = true;
    this.errorMessage = '';

    // Send the DELETE request to the API
    this.http.delete(`${environment.apiBaseUrl}/api/projects/${id}`).subscribe({
      next: () => {
        this.successMessage = 'Project deleted successfully!';
        this.projectId = '';
        this.showConfirmation = false;
        this.isDeleting = false;
      },
      error: () => {
        this.errorMessage = 'Unable to delete the project.';
        this.isDeleting = false;
        this.showConfirmation = false;
      }
    });
  }

  cancelDelete(): void {
    this.showConfirmation = false;
  }
}
