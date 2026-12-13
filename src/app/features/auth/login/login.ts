import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  email = '';
  password = '';
  showPassword = false;

  errorMessage = '';
  isLoading = false;

togglePassword(): void {
  this.showPassword = !this.showPassword;
}

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  onLogin(): void {

    this.errorMessage = '';

    if (!this.email || !this.password) {
      this.errorMessage = 'Email and password are required.';
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email: this.email,
      password: this.password
    }).subscribe({

      next: (response) => {

        console.log('Login successful:', response);

        this.isLoading = false;

        // Go to dashboard after successful login
        this.router.navigate(['/dashboard']);
      },

      error: (error) => {

        console.error('Login failed:', error);

        this.isLoading = false;

        if (error.status === 401) {
          this.errorMessage = 'Invalid email or password.';
        }
        else {
          this.errorMessage = 'Login failed. Please try again.';
        }
      }

    });
  }
  goToRegister(): void {
    this.router.navigate(['/register']);
  }
  goToForgotPassword(): void {
  this.router.navigate(['/forgot-password']);
}
}