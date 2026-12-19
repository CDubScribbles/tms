/**
 * File: project-search.component.ts
 * Author: Clifford Smith
 * Date: 12/19/2026
 * Description: Component that searches projects by name (Sprint 4, Student C).
 *              Shows the matching projects' ID, name, description, start date and end date,
 *              as the Group 1 TDD (Story 10: Search Projects) describes.
 */

import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
// Sprint 4, Student C: reuse the Project shape already exported by the list component
import { Project } from '../project-list/project-list.component';

@Component({
  selector: 'app-project-search',
  standalone: true,
  // Sprint 4, Student C: ReactiveFormsModule runs the search form, DatePipe formats the start and end dates
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <h1>Search Projects</h1>

    <form [formGroup]="searchForm" (ngSubmit)="search()">
      <label for="name">Project name:</label>
      <input id="name" type="text" formControlName="name" />

      <button type="submit">Search</button>
    </form>

    @if (loading) {
      <p>Searching...</p>
    }

    @if (errorMessage) {
      <p role="alert">{{ errorMessage }}</p>
    }

    @if (searched) {
      @if (projects.length > 0) {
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
                <!-- 'UTC' keeps the date as entered: dates are stored at midnight UTC, and the browser's own
                     time zone would show the day before in the United States (same fix as the project list) -->
                <td>{{ project.startDate | date: 'mediumDate' : 'UTC' }}</td>
                <td>{{ project.endDate ? (project.endDate | date: 'mediumDate' : 'UTC') : 'None' }}</td>
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <p>No projects match your search.</p>
      }
    }
  `,
  styles: ``
})
export class ProjectSearchComponent {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  // Sprint 4, Student C: one control for the search field; '' means "not filled in"
  searchForm = this.fb.group({
    name: ['']
  });

  projects: Project[] = [];
  searched = false; // true only after a search has finished successfully
  loading = false;
  errorMessage = '';

  // Send the typed name to GET /api/projects/search
  search(): void {
    const nameText = String(this.searchForm.value.name ?? '').trim();

    // The API requires a name, so stop here instead of sending a request that will fail
    if (!nameText) {
      this.projects = [];
      this.searched = false;
      this.errorMessage = 'Enter a project name to search.';
      return;
    }

    this.loading = true;
    this.searched = false;
    this.errorMessage = '';

    // HttpParams encodes the name safely for the query string (spaces, ampersands and so on)
    const params = new HttpParams().set('name', nameText);

    this.http.get<Project[]>(`${environment.apiBaseUrl}/api/projects/search`, { params }).subscribe({
      next: (projects) => {
        this.projects = projects;
        this.searched = true;
        this.loading = false;
      },
      error: (error) => {
        this.projects = [];
        this.loading = false;
        // A 400 carries a specific message from the API; anything else gets the general message
        this.errorMessage =
          error.status === 400 && error.error?.message
            ? error.error.message
            : 'Unable to search projects.';
      }
    });
  }
}
