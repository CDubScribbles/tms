/**
 * Week 8 fix (UI feedback: UI incomplete): replaced the starter "Main Content" placeholder with a real
 * home page: a short description, links to every feature, and the API status line.
 *   1. Imported RouterLink for the feature links.
 *   2. Replaced the placeholder template.
 *   3. The existing server-message request is unchanged; it is now labeled "API status".
 * Sprint 3, Student C (Clifford Smith, 12/12/2026):
 *   4. Added a Projects link to the feature list.
 * Sprint 3 integration (Clifford Smith, 12/13/2026):
 *   5. Added Create Project and Read Project links to the feature list.
 * Sprint 4, Student C (Clifford Smith, 12/19/2026):
 *   6. Added a Search Projects link to the feature list.
 */

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  // Week 8 fix: RouterLink added for the feature links
  imports: [RouterLink],
  template: `
    <h1>Welcome to the Task Management System</h1>
    <p>
      Create, view, update, search and delete tasks. Pick a feature below to get started.
    </p>

    <h2>What you can do</h2>
    <ul class="feature-list">
      <li><a routerLink="/tasks">All Tasks</a> &ndash; see every task, with an Edit link on each row to update it</li>
      <li><a routerLink="/tasks/create">Create Task</a> &ndash; add a new task</li>
      <li><a routerLink="/tasks/read">Read Task</a> &ndash; look up one task by its ID</li>
      <li><a routerLink="/tasks/search">Search Tasks</a> &ndash; find tasks by title, status, priority or project</li>
      <li><a routerLink="/tasks/delete">Delete Task</a> &ndash; remove a task by its ID, with a confirmation step</li>
      <!-- Sprint 3, Student C -->
      <li><a routerLink="/projects">Projects</a> &ndash; see every project with its start and end dates</li>
      <!-- Sprint 3 integration: links for the Create Project and Read Project pages -->
      <li><a routerLink="/projects/create">Create Project</a> &ndash; add a new project</li>
      <li><a routerLink="/projects/read">Read Project</a> &ndash; look up one project by its project ID</li>
      <!-- Sprint 4, Student A: link to the Update Project page -->
      <li><a routerLink="/projects/update">Update Project</a> &ndash; find and update an existing project by its project ID</li>
      <!-- Sprint 4, Student C: link to the Search Projects page -->
      <li><a routerLink="/projects/search">Search Projects</a> &ndash; find projects by name</li>
    </ul>

    <p class="api-status">
      <strong>API status:</strong> {{ serverMessage || 'Checking the server...' }}
    </p>
  `,
  // Week 8 fix: small spacing rules for the feature list and status line
  styles: `
    .feature-list li {
      margin-bottom: 0.4rem;
    }

    .api-status {
      margin-top: 1.5rem;
      color: #5b6579;
    }
  `
})
export class HomeComponent {
  serverMessage: string;

  constructor(private http: HttpClient) {
    this.serverMessage = '';

    // Simulate a server request that takes 2 seconds to complete
    setTimeout(() => {
      this.http.get(`${environment.apiBaseUrl}/api`).subscribe({
        next: (res: any) => {
          this.serverMessage = res['message'];
        },
        error: (err) => {
          this.serverMessage = 'Error loading server message';
        }
      });
    }, 2000);
  }
}
