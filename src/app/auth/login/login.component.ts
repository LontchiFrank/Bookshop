import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class Login {
  email = '';
  password = '';

  constructor(private router: Router) {}

  onSubmit() {
    // In a real app, this would authenticate with a backend
    console.log('Login attempt:', { email: this.email, password: this.password });
    // Mock login - redirect to home
    // this.router.navigate(['/']);
  }
}

