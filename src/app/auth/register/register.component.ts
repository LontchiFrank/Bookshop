import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class Register {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  constructor(private router: Router) {}

  onSubmit() {
    // In a real app, this would register with a backend
    console.log('Registration attempt:', { 
      name: this.name, 
      email: this.email, 
      password: this.password 
    });
    // Mock registration - redirect to login
    // this.router.navigate(['/login']);
  }
}

