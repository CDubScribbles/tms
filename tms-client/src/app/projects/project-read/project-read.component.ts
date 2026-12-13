
/**
 * File: project-read.component.ts
 * Author: Boyd Vigness
 * Date: 12/13/2026
 * Description: Component for reading a project by ID.
 */

import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Project {
  _id: string;
  projectId: number;
  name: string;
  description?: string;
  startDate: string;
  endDate?: string;
  dateCreated?: string;
  dateModified?: string;
}

@Component({
  selector: 'app-project-read',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <h1>Read Project by ID</h1>

    <form (ngSubmit)="readProject()">
      <label for="projectId">Project ID:</label>
      <input
        id="projectId"
        name="projectId"
        type="text"
        [(ngModel)]="projectId"
        required
      />
      <button type="submit">Find Project</button>
    </form>

    @if (loading) {
      <p>Loading project...</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }

    @if (project) {
      <h2>{{ project.name }}</h2>
      <p><strong>Description:</strong> {{ project.description || 'None' }}</p>
      <p><strong>Start Date:</strong>
        {{ project.startDate | date: 'mediumDate':'UTC' }}
      </p>
      <p><strong>End Date:</strong>
        {{ project.endDate ? (project.endDate | date: 'mediumDate':'UTC') : 'None' }}
      </p>
      <p><strong>Project ID:</strong> {{ project.projectId }}</p>
      <p><strong>MongoDB ID:</strong> {{ project._id }}</p>
    }
  `,
  styles: ``
})
export class ProjectReadComponent {
  private http = inject(HttpClient);

  projectId = '';
  project: Project | null = null;
  loading = false;
  errorMessage = '';

  // Retrieve a project using its numeric project ID
  readProject(): void {
    const id = this.projectId.trim();

    if (!id) {
      this.project = null;
      this.errorMessage = 'Please enter a project ID.';
      return;
    }

    if (!/^\d+$/.test(id)) {
      this.project = null;
      this.errorMessage = 'Invalid project ID.';
      return;
    }

    this.loading = true;
    this.project = null;
    this.errorMessage = '';

    this.http.get<Project>(
      `${environment.apiBaseUrl}/api/projects/${id}`
    ).subscribe({
      next: (project) => {
        this.project = project;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;

        if (error.status === 404) {
          this.errorMessage = 'Project not found.';
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid project ID.';
        } else {
          this.errorMessage = 'Unable to retrieve project.';
        }
      }
    });
  }
}
