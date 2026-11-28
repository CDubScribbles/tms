import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { TaskCreateComponent } from './tasks/task-create/task-create.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'tasks/create',
    component: TaskCreateComponent
  }
];