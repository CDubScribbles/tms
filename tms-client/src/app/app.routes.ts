/**
 * Sprint 2, Student C changes in this file (Clifford Smith, 12/06/2026):
 *   1. Imported TaskSearchComponent.
 *   2. Added the tasks/search route.
 *
 * Week 8 fix (Clifford Smith, 12/12/2026):
 *   3. Imported NotFoundComponent.
 *   4. Added a catch-all route ('**') at the end so an unknown URL shows a Page Not Found screen.
 *
 * Sprint 3, Student C (Clifford Smith, 12/12/2026):
 *   5. Imported ProjectListComponent.
 *   6. Added the projects route (above the catch-all route).
 *
 * Sprint 4, Student C (Clifford Smith, 12/19/2026):
 *   7. Imported ProjectSearchComponent.
 *   8. Added the projects/search route (above the catch-all route).
 */

import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
// Sprint 1, Student A: Create a new task
import { TaskCreateComponent } from './tasks/task-create/task-create.component';
// Sprint 1, Student C (T5): list all tasks page
import { TaskListComponent } from './tasks/task-list/task-list.component';
// Sprint 1, Student B: Read task by ID
import { TaskReadComponent } from './tasks/task-read/task-read.component';
// Sprint 2, Student A: Update an existing task
import { TaskUpdateComponent } from './tasks/task-update/task-update.component';
// Sprint 2, Student C: Search tasks
import { TaskSearchComponent } from './tasks/task-search/task-search.component';
// Sprint 2, Student B: Delete a task
import { TaskDeleteComponent } from './tasks/task-delete/task-delete.component';
// Sprint 3, Student C: list all projects page
import { ProjectListComponent } from './projects/project-list/project-list.component';
// Sprint 3, Student A: Create a new project
import { ProjectCreateComponent } from './projects/project-create/project-create.component';
// Sprint 3, Student B: Read project by ID
import { ProjectReadComponent } from './projects/project-read/project-read.component';
// Sprint 4, Student A: Update an existing project
import { ProjectUpdateComponent } from './projects/project-update/project-update.component';
// Sprint 4, Student C: Search projects by name
import { ProjectSearchComponent } from './projects/project-search/project-search.component';
// Sprint 4, Student B: Delete a project
import { ProjectDeleteComponent } from './projects/project-delete/project-delete.component';
// Week 8 fix: page shown for URLs that match no route
import { NotFoundComponent } from './not-found/not-found.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
    // Sprint 1, Student C (T5): list all tasks page
  {
    path: 'tasks',
    component: TaskListComponent
  },
  // Sprint 1, Student A: Create a new task
  {
    path: 'tasks/create',
    component: TaskCreateComponent
  },
  // Sprint 1, Student B: Read task by ID
  {
    path: 'tasks/read',
    component: TaskReadComponent
  },
  // Sprint 2, Student A: Update task by ID
  {
    path: 'tasks/update/:id',
    component: TaskUpdateComponent
  },
  // Sprint 2, Student C: Search tasks page
  {
    path: 'tasks/search',
    component: TaskSearchComponent
  },
  // Sprint 2, Student B: Delete a task
  {
    path: 'tasks/delete',
    component: TaskDeleteComponent
  },
  // Sprint 3, Student C: List all projects
  {
    path: 'projects',
    component: ProjectListComponent
  },
  // Sprint 3, Student A: Create a new project
  {
    path: 'projects/create',
    component: ProjectCreateComponent
  },
  // Sprint 3, Student B: Read project by ID
  {
    path: 'projects/read',
    component: ProjectReadComponent
  },
  // Sprint 4, Student A: Update an existing project
  {
    path: 'projects/update',
    component: ProjectUpdateComponent
  },
  // Sprint 4, Student C: Search projects by name
  {
    path: 'projects/search',
    component: ProjectSearchComponent
  },
  // Sprint 4, Student B: Delete a project
  {
    path: 'projects/delete',
    component: ProjectDeleteComponent
  },
  // Week 8 fix: catch-all route; must stay LAST because routes are matched top to bottom
  {
    path: '**',
    component: NotFoundComponent
  }
];
