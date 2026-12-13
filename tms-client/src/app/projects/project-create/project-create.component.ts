/**
 * File: project-create.component.ts
 * Author: Darwin Pena Cabrera
 * Date: 12/13/2026
 * Description: Component for creating projects
 *              (Sprint 3, Student A).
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
  selector: 'app-project-create',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <h1>Create Project</h1>

    <form [formGroup]="projectForm" (ngSubmit)="onSubmit()">
      <div>
        <label for="projectId">Project ID</label>
        <input
          id="projectId"
          type="number"
          step="1"
          min="1"
          formControlName="projectId"
        />
      </div>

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

      <button type="submit" [disabled]="projectForm.invalid">
        Create Project
      </button>

      <button
        type="button"
        class="secondary"
        (click)="clearForm()"
      >
        Clear Form
      </button>
    </form>

    @if (successMessage) {
      <p class="message-success">{{ successMessage }}</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }
  `,
  styles: ``
})
export class ProjectCreateComponent {
  private formBuilder = inject(FormBuilder);
  private http = inject(HttpClient);

  successMessage = '';
  errorMessage = '';

  projectForm = this.formBuilder.group(
    {
      projectId: [
        null as number | null,
        [
          Validators.required,
          Validators.min(1),
          Validators.pattern(/^\d+$/)
        ]
      ],
      name: ['', [Validators.required, Validators.pattern(/\S+/)]],
      description: [''],
      startDate: ['', Validators.required],
      endDate: ['']
    },
    { validators: projectDateValidator }
  );

  clearForm(): void {
    this.projectForm.reset();
    this.successMessage = '';
    this.errorMessage = '';
  }

  onSubmit(): void {
    if (this.projectForm.invalid) {
      this.projectForm.markAllAsTouched();
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    const formValue = this.projectForm.getRawValue();

    const project = {
      projectId: formValue.projectId,
      name: formValue.name?.trim(),
      description: formValue.description ?? '',
      startDate: formValue.startDate,
      ...(formValue.endDate
        ? { endDate: formValue.endDate }
        : {})
    };

    this.http.post(
      `${environment.apiBaseUrl}/api/projects`,
      project
    ).subscribe({
      next: () => {
        this.successMessage = 'Project created successfully!';
        this.projectForm.reset();
      },
      error: (error) => {
        this.errorMessage =
          error.status === 409 && error.error?.message
            ? error.error.message
            : 'Unable to create the project.';
      }
    });
  }
}