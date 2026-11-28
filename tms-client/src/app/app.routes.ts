import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { TaskCreateComponent } from './tasks/task-create/task-create.component';
// Sprint 1, Student C (T5): list all tasks page
import { TaskListComponent } from './tasks/task-list/task-list.component';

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
  }
];
