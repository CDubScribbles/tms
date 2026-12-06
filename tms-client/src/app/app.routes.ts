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
  }
];
