/**
 * Sprint 2, Student C changes in this file (Clifford Smith, 12/06/2026):
 *   1. Imported TaskSearchComponent.
 *   2. Added the tasks/search route.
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
  }
];
