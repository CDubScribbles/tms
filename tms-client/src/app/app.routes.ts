import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { TaskCreateComponent } from './tasks/task-create/task-create.component';
// Sprint 1, Student C (T5): list all tasks page
import { TaskListComponent } from './tasks/task-list/task-list.component';
// Sprint 1, Student B: Read task by ID
import { TaskReadComponent } from './tasks/task-read/task-read.component';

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
  {
    path: 'tasks/create',
    component: TaskCreateComponent
  },
  // Sprint 1, Student B: Read task by ID
  {
    path: 'tasks/read',
    component: TaskReadComponent
  }
];
