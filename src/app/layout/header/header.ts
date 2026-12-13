import {
  Component,
  HostListener,
  OnDestroy,
  OnInit
} from '@angular/core';

import { Router } from '@angular/router';

import { Subscription, interval } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { ProductService } from '../../core/services/product.service';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
}

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {

  user: any;

  isProfileMenuOpen = false;
  isNotificationOpen = false;

  notifications: NotificationItem[] = [];

  readNotificationIds: number[] = [];

  private notificationSubscription?: Subscription;

  constructor(
    private authService: AuthService,
    private productService: ProductService,
    private router: Router
  ) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {

    const savedReadNotifications =
      localStorage.getItem('readNotifications');

    if (savedReadNotifications) {

      this.readNotificationIds =
        JSON.parse(savedReadNotifications);

    }

    this.loadNotifications();

    this.notificationSubscription =
      interval(30000).subscribe(() => {

        this.loadNotifications();

      });
  }

  loadNotifications(): void {

    this.productService.getProducts().subscribe({

      next: products => {

        this.notifications = products
          .filter(product => product.stock <= 5)
          .map(product => {

            const isCritical =
              product.stock <= 2;

            return {

              id: product.id,

              title: isCritical
                ? 'Critical Stock'
                : 'Low Stock',

              message:
                `${product.name} has only ${product.stock} item(s) left.`,

              type: isCritical
                ? 'critical-stock'
                : 'low-stock'

            };

          });

      },

      error: error => {

        console.error(
          'Failed to load notifications:',
          error
        );

      }

    });
  }

  get unreadCount(): number {

    return this.notifications.filter(
      notification =>
        !this.isRead(notification.id)
    ).length;

  }

  markAsRead(id: number): void {

    if (!this.readNotificationIds.includes(id)) {

      this.readNotificationIds.push(id);

      localStorage.setItem(
        'readNotifications',
        JSON.stringify(
          this.readNotificationIds
        )
      );

    }
  }

  isRead(id: number): boolean {

    return this.readNotificationIds.includes(id);

  }

  markAllAsRead(): void {

    this.readNotificationIds =
      this.notifications.map(
        notification => notification.id
      );

    localStorage.setItem(
      'readNotifications',
      JSON.stringify(
        this.readNotificationIds
      )
    );

  }

  toggleNotificationMenu(): void {

    this.isNotificationOpen =
      !this.isNotificationOpen;

    this.isProfileMenuOpen = false;
  }

  toggleProfileMenu(): void {

    this.isProfileMenuOpen =
      !this.isProfileMenuOpen;

    this.isNotificationOpen = false;
  }

  goToProducts(): void {

  this.isNotificationOpen = false;

  this.router.navigate(['/products']);

}

goToProduct(id: number): void {

  this.markAsRead(id);

  this.isNotificationOpen = false;

  this.router.navigate(['/products', id]);

}

  goToChangePassword(): void {

    this.isProfileMenuOpen = false;

    this.router.navigate(['/change-password']);

  }

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);

  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    const target =
      event.target as HTMLElement;

    if (!target.closest('.notification-menu')) {

      this.isNotificationOpen = false;

    }

    if (!target.closest('.profile-menu')) {

      this.isProfileMenuOpen = false;

    }

  }

  ngOnDestroy(): void {

    this.notificationSubscription?.unsubscribe();

  }

}