import { Routes } from '@angular/router';
import { Landing } from './landing/landing.component';
import { Search } from './search/search.component';
import { Details } from './details/details.component';
import { Login } from './auth/login/login.component';
import { Register } from './auth/register/register.component';

export const routes: Routes = [
  { path: '', component: Landing },
  { path: 'search', component: Search },
  { path: 'book/:id', component: Details },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
];
