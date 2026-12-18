/**
 * File: project-update.component.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/17/2026
 * Description: Component for updating existing projects
 *              (Sprint 4, Student A).
 */

import { Component, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Project {
  projectId: number;
  name: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
}

// Validate that the end date comes after the start date.
function projectDateValidator(
  control: AbstractControl
): ValidationErrors | null {
  const startDate = control.get('startDate')?.value;
  const endDate = control.get('endDate')?.value;

  if (!startDate || !endDate) {
    return null;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end <= start
  ) {
    return { invalidDateRange: true };
  }

  return null;
}

@Component({
  selector: 'app-project-update',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Update Project</h1>

    <div>
      <label for="projectId">Project ID</label>
      <input
        id="projectId"
        type="text"
        [value]="projectId"
        #projectIdInput
      />
      <button
        type="button"
        (click)="loadProject(projectIdInput.value)"
        [disabled]="loading"
      >
        Find Project
      </button>
    </div>

    @if (loading) {
      <p>Loading project...</p>
    }

    @if (projectLoaded) {
      <form [formGroup]="projectForm" (ngSubmit)="onSubmit()">
        <p>Editing Project ID: {{ loadedProjectId }}</p>

        <div>
          <label for="name">Project Name</label>
          <input id="name" type="text" formControlName="name" />
        </div>

        <div>
          <label for="description">Description</label>
          <textarea
            id="description"
            formControlName="description"
          ></textarea>
        </div>

        <div>
          <label for="startDate">Start Date</label>
          <input
            id="startDate"
            type="date"
            formControlName="startDate"
          />
        </div>

        <div>
          <label for="endDate">End Date (Optional)</label>
          <input
            id="endDate"
            type="date"
            formControlName="endDate"
          />
        </div>

        @if (projectForm.hasError('invalidDateRange')) {
          <p role="alert">
            End date must be after start date.
          </p>
        }

        <button type="submit" [disabled]="projectForm.invalid || saving">
          Update Project
        </button>
      </form>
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
export class ProjectUpdateComponent {
  private formBuilder = inject(FormBuilder);
  private http = inject(HttpClient);

  projectId = '';
  loadedProjectId: number | null = null;
  projectLoaded = false;
  loading = false;
  saving = false;
  successMessage = '';
  errorMessage = '';

  projectForm = this.formBuilder.group(
    {
      name: ['', [Validators.required, Validators.pattern(/\S+/)]],
      description: [''],
      startDate: ['', Validators.required],
      endDate: ['']
    },
    { validators: projectDateValidator }
  );

  // Retrieve a project and populate the form.
  loadProject(value: string): void {
    const id = value.trim();

    this.projectId = id;
    this.projectLoaded = false;
    this.loadedProjectId = null;
    this.successMessage = '';
    this.errorMessage = '';

    if (!/^\d+$/.test(id)) {
      this.errorMessage = 'Please enter a valid project ID.';
      return;
    }

    this.loading = true;

    this.http.get<Project>(
      `${environment.apiBaseUrl}/api/projects/${id}`
    ).subscribe({
      next: (project) => {
        this.loadedProjectId = project.projectId;
        this.projectForm.setValue({
          name: project.name,
          description: project.description ?? '',
          startDate: project.startDate.slice(0, 10),
          endDate: project.endDate
            ? project.endDate.slice(0, 10)
            : ''
        });

        this.projectLoaded = true;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage = error.status === 404
          ? 'Project not found.'
          : 'Unable to retrieve project.';
      }
    });
  }

  // Save changes to the existing project.
  onSubmit(): void {
    if (!this.projectLoaded || this.loadedProjectId === null) {
      return;
    }

    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    const formValue = this.projectForm.getRawValue();

    const updatedProject = {
      name: formValue.name?.trim(),
      description: formValue.description ?? '',
      startDate: formValue.startDate,
      endDate: formValue.endDate || null
    };

    this.http.put(
      `${environment.apiBaseUrl}/api/projects/${this.loadedProjectId}`,
      updatedProject
    ).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Project updated successfully!';
      },
      error: (error) => {
        this.saving = false;
        this.errorMessage = error.status === 404
          ? 'Project not found.'
          : 'Unable to update the project.';
      }
    });
  }
}