/**
 * Week 8 fix (UI feedback: "UI was incomplete / not fully developed"; navigation was limited):
 * replaced the starter shell (Home / About / Contact links that went nowhere, "MEAN Stack Starter
 * Project" title) with a real header, a working navigation bar and a footer.
 *   1. Imported RouterLink and RouterLinkActive so the nav links navigate and highlight the current page.
 *   2. Replaced the placeholder nav with links to every task page (All Tasks, Create, Read, Search, Delete).
 *      Update has no nav link because it needs a task ID; it is reached with the Edit link on the task list.
 *   3. Replaced the starter title and footer text with the real project name.
 *   4. Added a "skip to main content" link and aria-label for keyboard and screen-reader users.
 *   5. Replaced the starter inline styles with header, nav and footer styles (page content is styled in styles.css).
 *   6. Added currentYear so the footer year is not hard-coded.
 *
 * Sprint 3, Student C (Clifford Smith, 12/12/2026):
 *   7. Added a Projects link to the navigation bar (to /projects).
 *
 * Sprint 4, Student C (Clifford Smith, 12/19/2026):
 *   8. Added a Search Projects link to the navigation bar (to /projects/search).
 */

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  // Week 8 fix: RouterLink and RouterLinkActive added for the navigation bar
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <div class="container">
      <header class="site-header">
        <div class="brand">Task Management System</div>
        <nav aria-label="Main navigation">
          <ul>
            <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a></li>
            <li><a routerLink="/tasks" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">All Tasks</a></li>
            <li><a routerLink="/tasks/create" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Create Task</a></li>
            <li><a routerLink="/tasks/read" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Read Task</a></li>
            <li><a routerLink="/tasks/search" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Search Tasks</a></li>
            <li><a routerLink="/tasks/delete" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Delete Task</a></li>
            <!-- Sprint 3, Student C: link to the project list -->
            <li><a routerLink="/projects" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Projects</a></li>
            <!-- Sprint 3, Student A: link to create a project -->
            <li><a routerLink="/projects/create" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Create Project</a></li>
            <!-- Sprint 3 integration: Student B's Read Project page had a route but no nav link -->
            <li><a routerLink="/projects/read" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Read Project</a></li>
            <!-- Sprint 4, Student A: Update an existing project -->
            <li><a routerLink="/projects/update" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Update Project</a></li>
            <!-- Sprint 4, Student C: Search projects by name -->
            <li><a routerLink="/projects/search" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Search Projects</a></li>
          </ul>
        </nav>
      </header>
      <main id="main-content">
        <section>
          <router-outlet />
        </section>
      </main>
      <footer class="site-footer">
        <p>&copy; {{ currentYear }} Task Management System &middot; WEB 450 Group 1, Bellevue University</p>
      </footer>
    </div>
  `,
  styles: `
    /* Week 8 fix: page layout (header on top, content in the middle, footer pinned to the bottom) */
    .container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      margin: 0 auto;
    }

    .site-header {
      background-color: #1b2540;
      color: #fff;
      padding: 0.75rem 1.5rem;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem 1.5rem;
    }

    .brand {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: 0.02em;
    }

    nav ul {
      list-style-type: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      margin: 0;
      padding: 0;
    }

    nav a {
      display: block;
      padding: 0.45rem 0.8rem;
      color: #dbe3ff;
      text-decoration: none;
      border-radius: 6px;
    }

    nav a:hover {
      background-color: #2c3a63;
      color: #fff;
    }

    /* Week 8 fix: highlight the page the user is on */
    nav a.active {
      background-color: #f2b705;
      color: #1b2540;
      font-weight: 700;
    }

    main {
      flex: 1;
      width: 100%;
      max-width: 60rem;
      box-sizing: border-box;
      margin: 0 auto;
      padding: 1.5rem;
    }

    main section {
      background-color: #fff;
      border: 1px solid #d5dbe7;
      border-radius: 8px;
      padding: 1.5rem;
      overflow-x: auto;
    }

    .site-footer {
      background-color: #e8ecf6;
      color: #5b6579;
      text-align: center;
      font-size: 0.85rem;
      padding: 0.5rem 0;
    }

    .site-footer p {
      margin: 0.25rem 0;
    }

    /* Week 8 fix: skip link is hidden until it gets keyboard focus */
    .skip-link {
      position: absolute;
      left: -999px;
      top: 0;
      background: #f2b705;
      color: #1b2540;
      padding: 0.5rem 1rem;
      z-index: 10;
    }

    .skip-link:focus {
      left: 0.5rem;
    }
  `
})
export class AppComponent {
  title = 'ets-client';
  // Week 8 fix: footer year comes from the clock instead of being typed in
  currentYear = new Date().getFullYear();
}
