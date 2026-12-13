import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  isAdmin = false;
  user: any;

  constructor(private authService: AuthService) {
    this.user = this.authService.getUser();
    this.isAdmin = this.authService.isAdmin();
  }
}