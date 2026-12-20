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
 * Sprint 4 UI polish (Clifford Smith, 12/19/2026):
 *   7. The bulleted list of links is now two cards, Tasks and Projects, each with its own actions.
 *      Every link, its destination and its order are unchanged, and the wrapper keeps the
 *      "feature-list" class, so the existing link test still checks them.
 *   8. Replaced the old list and status styles with card, action and status styles.
 *   9. The API status line is now a small status pill. The request behind it is unchanged.
 *  10. The first word of each action description now starts with a capital letter.
 * Sprint 4 integration (Clifford Smith, 12/20/2026):
 *  11. Added the Delete Project action to the Projects card.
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
    <p class="lead">
      Create, view, update, search and delete tasks and projects. Pick a feature below to get started.
    </p>

    <!-- Sprint 4 UI polish: the two feature areas side by side. The wrapper keeps the feature-list class. -->
    <div class="feature-list">
      <section class="feature-card" aria-labelledby="home-tasks-heading">
        <h2 id="home-tasks-heading">Tasks</h2>
        <p class="card-intro">Create, find and manage individual tasks.</p>
        <a class="action" routerLink="/tasks"><strong>All Tasks</strong><span>See every task, with an Edit link on each row to update it</span></a>
        <a class="action" routerLink="/tasks/create"><strong>Create Task</strong><span>Add a new task</span></a>
        <a class="action" routerLink="/tasks/read"><strong>Read Task</strong><span>Look up one task by its ID</span></a>
        <a class="action" routerLink="/tasks/search"><strong>Search Tasks</strong><span>Find tasks by title, status, priority or project</span></a>
        <a class="action" routerLink="/tasks/delete"><strong>Delete Task</strong><span>Remove a task by its ID, with a confirmation step</span></a>
      </section>

      <section class="feature-card" aria-labelledby="home-projects-heading">
        <h2 id="home-projects-heading">Projects</h2>
        <p class="card-intro">Organize the work that your tasks belong to.</p>
        <!-- Sprint 3, Student C -->
        <a class="action" routerLink="/projects"><strong>All Projects</strong><span>See every project with its start and end dates</span></a>
        <!-- Sprint 3 integration: links for the Create Project and Read Project pages -->
        <a class="action" routerLink="/projects/create"><strong>Create Project</strong><span>Add a new project</span></a>
        <a class="action" routerLink="/projects/read"><strong>Read Project</strong><span>Look up one project by its project ID</span></a>
        <!-- Sprint 4, Student A: link to the Update Project page -->
        <a class="action" routerLink="/projects/update"><strong>Update Project</strong><span>Find and update an existing project by its project ID</span></a>
        <!-- Sprint 4, Student C: link to the Search Projects page -->
        <a class="action" routerLink="/projects/search"><strong>Search Projects</strong><span>Find projects by name</span></a>
        <!-- Sprint 4 integration: link to the Delete Project page (Student B) -->
        <a class="action" routerLink="/projects/delete"><strong>Delete Project</strong><span>Remove a project and its tasks by project ID, with a confirmation step</span></a>
      </section>
    </div>

    <p class="api-status">
      <strong>API status:</strong> {{ serverMessage || 'Checking the server...' }}
    </p>
  `,
  // Sprint 4 UI polish: card grid, action rows and status line (replaces the Week 8 list and status styles)
  styles: `
    .lead {
      color: #5b6579;
      font-size: 1.05rem;
      max-width: 40rem;
    }

    /* Two cards side by side; they stack into one column on narrow screens */
    .feature-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
      gap: 1.25rem;
      margin-top: 1.5rem;
    }

    .feature-card {
      background: #f8f9fc;
      border: 1px solid #d5dbe7;
      border-top: 4px solid #f2b705;
      border-radius: 8px;
      padding: 1rem 1.25rem 1.25rem;
    }

    .feature-card h2 {
      margin: 0 0 0.25rem;
    }

    .card-intro {
      margin: 0 0 0.75rem;
      color: #5b6579;
    }

    /* Each feature is one clickable row: bold name, then a short description underneath */
    .action {
      display: block;
      margin-top: 0.4rem;
      padding: 0.55rem 0.8rem;
      background: #fff;
      border: 1px solid #d5dbe7;
      border-radius: 6px;
      color: #1d2433;
      text-decoration: none;
    }

    .action strong {
      display: block;
      color: #2f4fcf;
    }

    .action span {
      display: block;
      font-size: 0.9rem;
      color: #5b6579;
    }

    .action:hover {
      border-color: #2f4fcf;
      background: #eef2ff;
    }

    /* The API status line is a small pill under the cards */
    .api-status {
      display: inline-block;
      margin-top: 1.5rem;
      padding: 0.3rem 0.8rem;
      background: #e8ecf6;
      border-radius: 999px;
      font-size: 0.9rem;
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
