import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ProductService } from '../../core/services/product.service';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  // ==============================
  // DASHBOARD STATISTICS
  // ==============================

  totalProducts = 0;
  activeProducts = 0;
  totalStock = 0;
  lowStockProducts = 0;
  totalInventoryValue = 0;


  // ==============================
  // PRODUCT DATA
  // ==============================

  products: any[] = [];
  latestProducts: any[] = [];
  lowStockProductList: any[] = [];



  // ==============================
  // UI STATE
  // ==============================

  isLoading = false;

  errorMessage = '';


  // ==============================
  // CONSTRUCTOR
  // ==============================

  constructor(
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }


  // ==============================
  // INITIALIZATION
  // ==============================

  ngOnInit(): void {

    this.loadDashboardData();

  }


  // ==============================
  // LOAD DASHBOARD DATA
  // ==============================

  loadDashboardData(): void {

    this.isLoading = true;

    this.errorMessage = '';


    this.productService.getProducts().subscribe({

      next: (response) => {

        console.log(
          'Dashboard products:',
          response
        );


        this.products = response;

        this.latestProducts =
          this.products.slice(0, 5);


        // ==============================
        // TOTAL PRODUCTS
        // ==============================

        this.totalProducts =
          this.products.length;


        // ==============================
        // ACTIVE PRODUCTS
        // ==============================

        this.activeProducts =
          this.products.filter(
            product =>
              this.getProductStatus(
                product.stock
              ) === 'Active'
          ).length;


        // ==============================
        // TOTAL STOCK
        // ==============================

        this.totalStock =
          this.products.reduce(
            (total, product) =>
              total + (product.stock || 0),
            0
          );

        this.totalInventoryValue =
          this.products.reduce(
            (total, product) =>
              total +
              ((product.price || 0) * (product.stock || 0)),
            0
          );


        // ==============================
        // LOW STOCK PRODUCTS
        // ==============================

        this.lowStockProductList =
          this.products
            .filter(
              product =>
                product.stock <= 5
            )
            .sort(
              (a, b) =>
                a.stock - b.stock
            );


        this.lowStockProducts =
          this.lowStockProductList.length;


        this.isLoading = false;


        this.cdr.detectChanges();

      },


      error: (error) => {

        console.error(
          'Failed to load dashboard data:',
          error
        );


        this.errorMessage =
          'Failed to load dashboard data. Please try again.';


        this.isLoading = false;


        this.cdr.detectChanges();

      }

    });

  }


  // ==============================
  // PRODUCT STATUS
  // ==============================

  getProductStatus(stock: number): string {

    if (stock <= 5) {

      return 'Low Stock';

    }

    return 'Active';

  }


  // ==============================
  // PRODUCT BRAND
  // ==============================

  getBrand(product: any): string {

    return (
      product.brandName ||
      product.brand ||
      '-'
    );

  }


  // ==============================
  // NAVIGATION
  // ==============================

  addProduct(): void {

    this.router.navigate([
      '/products/add'
    ]);

  }


  viewAllProducts(): void {

    this.router.navigate([
      '/products'
    ]);

  }


  viewProduct(productId: number): void {

    this.router.navigate([
      '/products',
      productId
    ]);

  }

}