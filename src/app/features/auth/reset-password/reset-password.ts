import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {

  email = '';
  token = '';
  newPassword = '';
  confirmPassword = '';

  showPassword = false;
  showConfirmPassword = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
      this.token = params['token'] || '';
    });
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword =
      !this.showConfirmPassword;
  }

  onResetPassword(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.email ||
      !this.token ||
      !this.newPassword ||
      !this.confirmPassword
    ) {
      this.errorMessage =
        'All fields are required.';
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.errorMessage =
        'Passwords do not match.';
      return;
    }

    if (this.newPassword.length < 6) {
      this.errorMessage =
        'Password must be at least 6 characters.';
      return;
    }

    this.isLoading = true;

    this.authService.resetPassword(
      this.email,
      this.token,
      this.newPassword
    ).subscribe({

      next: response => {

        this.isLoading = false;

        this.successMessage =
          response.message ||
          'Password reset successfully.';

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },

      error: error => {

        this.isLoading = false;

        this.errorMessage =
          error.error?.message ||
          'Invalid or expired reset token.';
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
}