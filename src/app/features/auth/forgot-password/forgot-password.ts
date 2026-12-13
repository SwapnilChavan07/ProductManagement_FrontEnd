import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {

  email = '';

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email) {
      this.errorMessage = 'Email is required.';
      return;
    }

    this.isLoading = true;

    this.authService.forgotPassword(
      this.email.trim()
    ).subscribe({

      next: response => {

        this.isLoading = false;

        const token = response.token;

        this.successMessage =
          'Reset token generated successfully.';

        setTimeout(() => {
          this.router.navigate(
            ['/reset-password'],
            {
              queryParams: {
                email: this.email.trim(),
                token: token
              }
            }
          );
        }, 500);
      },

      error: error => {

        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          'No account found with this email.';
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}