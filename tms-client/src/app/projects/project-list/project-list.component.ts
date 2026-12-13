/**
 * File: project-list.component.ts
 * Author: Clifford Smith
 * Date: 12/12/2026
 * Description: Component that lists all projects (Sprint 3, Student C).
 *              Shows project ID, name, description, start date and end date, as the Group 1 TDD describes.
 */

import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

// Shape of a project document returned by GET /api/projects
export interface Project {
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
  selector: 'app-project-list',
  standalone: true,
  imports: [DatePipe],
  template: `
    <h1>Projects</h1>

    @if (loading) {
      <p>Loading projects...</p>
    } @else if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    } @else if (projects.length > 0) {
      <table>
        <thead>
          <tr>
            <th>Project ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Start Date</th>
            <th>End Date</th>
          </tr>
        </thead>
        <tbody>
          @for (project of projects; track project._id) {
            <tr>
              <td>{{ project.projectId }}</td>
              <td>{{ project.name }}</td>
              <td>{{ project.description }}</td>
              <!-- 'UTC' keeps the date the user entered: dates are stored at midnight UTC, and the
                   browser's own time zone would show the day before in the United States -->
              <td>{{ project.startDate | date: 'mediumDate' : 'UTC' }}</td>
              <td>{{ project.endDate ? (project.endDate | date: 'mediumDate' : 'UTC') : 'None' }}</td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p>No projects found.</p>
    }
  `,
  styles: ``
})
export class ProjectListComponent implements OnInit {
  private http = inject(HttpClient);

  projects: Project[] = [];
  loading = true;
  errorMessage = '';

  // Load all projects from the API when the component starts
  ngOnInit(): void {
    this.http.get<Project[]>(`${environment.apiBaseUrl}/api/projects`).subscribe({
      next: (projects) => {
        this.projects = projects;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Unable to load projects.';
        this.loading = false;
      }
    });
  }
}
