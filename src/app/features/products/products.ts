import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { ProductService } from '../../core/services/product.service';
import { AuthService } from '../../core/services/auth.service';
import {
  Category,
  CategoryService
} from '../../core/services/category.service';

import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { Toast } from '../../shared/toast/toast';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    DecimalPipe,
    FormsModule,
    ConfirmDialog,
    Toast
  ],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  products: any[] = [];
  filteredProducts: any[] = [];

  searchText = '';
  selectedStatus = '';
  selectedBrand = '';
  selectedCategory = '';

  categories: Category[] = [];

  sortBy = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  currentPage = 1;
  pageSize = 5;

  isLoading = true;
  errorMessage = '';
  successMessage = '';
  isAdmin = false;

  showDeleteDialog = false;
  selectedProductId: number | null = null;
  selectedProductName = '';

  Math = Math;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {

    this.isAdmin =
      this.authService.isAdmin();

    this.loadProducts();
    this.loadCategories();

  }

  loadCategories(): void {

    this.categoryService
      .getCategories()
      .subscribe({

        next: response => {

          this.categories =
            response.filter(
              category =>
                category.isActive !== false
            );

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Failed to load categories:',
            error
          );

        }

      });

  }

  loadProducts(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.productService
      .getProducts()
      .subscribe({

        next: response => {

          this.products = response;

          this.filteredProducts =
            [...response];

          this.currentPage = 1;

          this.isLoading = false;

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(error);

          this.errorMessage =
            'Failed to load products. Please try again.';

          this.isLoading = false;

          this.cdr.detectChanges();

        }

      });

  }

  getProductStatus(product: any): string {

    if (product.stock <= 5) {
      return 'Inactive';
    }

    return product.isActive
      ? 'Active'
      : 'Inactive';

  }

  applyFilters(): void {

    this.currentPage = 1;

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    this.filteredProducts =
      this.products.filter(product => {

        const name =
          (product.name || '')
            .toLowerCase();

        const brand =
          (
            product.brandName ||
            product.brand ||
            ''
          ).toLowerCase();

        const status =
          this.getProductStatus(product);

        const categoryMatches =
          !this.selectedCategory ||
          product.categoryId ===
          Number(this.selectedCategory);

        return (

          (!search ||
            name.includes(search) ||
            brand.includes(search))

          &&

          (!this.selectedStatus ||
            status === this.selectedStatus)

          &&

          (!this.selectedBrand ||
            (
              product.brandName ||
              product.brand ||
              ''
            ) === this.selectedBrand)

          &&

          categoryMatches

        );

      });

    if (this.sortBy) {
      this.sortProducts();
    }

  }

  sortProducts(): void {

    if (!this.sortBy) {
      return;
    }

    this.filteredProducts.sort((a, b) => {

      let valueA =
        a[this.sortBy];

      let valueB =
        b[this.sortBy];

      if (this.sortBy === 'name') {

        valueA =
          (valueA || '')
            .toLowerCase();

        valueB =
          (valueB || '')
            .toLowerCase();

      }

      if (valueA < valueB) {

        return this.sortDirection === 'asc'
          ? -1
          : 1;

      }

      if (valueA > valueB) {

        return this.sortDirection === 'asc'
          ? 1
          : -1;

      }

      return 0;

    });

  }

  toggleSortDirection(): void {

    this.sortDirection =
      this.sortDirection === 'asc'
        ? 'desc'
        : 'asc';

    this.sortProducts();

  }

  get availableBrands(): string[] {

    return [

      ...new Set(

        this.products
          .map(p =>
            p.brandName ||
            p.brand ||
            ''
          )
          .filter(Boolean)

      )

    ].sort();

  }

  changePageSize(): void {

    this.currentPage = 1;

  }

  get paginatedProducts(): any[] {

    const start =
      (this.currentPage - 1) *
      this.pageSize;

    return this.filteredProducts.slice(
      start,
      start + this.pageSize
    );

  }

  get totalPages(): number {

    return Math.ceil(
      this.filteredProducts.length /
      this.pageSize
    );

  }

  get pageNumbers(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, i) => i + 1
    );

  }

  goToPage(page: number): void {

    if (
      page >= 1 &&
      page <= this.totalPages
    ) {

      this.currentPage = page;

    }

  }

  previousPage(): void {

    if (this.currentPage > 1) {
      this.currentPage--;
    }

  }

  nextPage(): void {

    if (
      this.currentPage <
      this.totalPages
    ) {

      this.currentPage++;

    }

  }

  addProduct(): void {

    this.router.navigate([
      '/products/add'
    ]);

  }

  viewProduct(id: number): void {

    this.router.navigate([
      '/products',
      id
    ]);

  }

  editProduct(id: number): void {

    this.router.navigate([
      '/products/edit',
      id
    ]);

  }

  toggleStatus(product: any): void {

    if (product.stock <= 5) {

      this.errorMessage =
        'Product cannot be activated while stock is 5 or below.';

      return;

    }

    const newStatus =
      !product.isActive;

    this.errorMessage = '';
    this.successMessage = '';

    this.productService
      .updateStatus(
        product.id,
        newStatus
      )
      .subscribe({

        next: () => {

          product.isActive =
            newStatus;

          this.applyFilters();

          this.successMessage =
            newStatus
              ? 'Product activated successfully.'
              : 'Product deactivated successfully.';

          this.cdr.detectChanges();

        },

        error: error => {

          console.error(
            'Status update failed:',
            error
          );

          if (error.status === 401) {

            this.errorMessage =
              'Please login again.';

          } else if (error.status === 403) {

            this.errorMessage =
              'You do not have permission to change product status.';

          } else if (error.status === 404) {

            this.errorMessage =
              'Product not found.';

          } else {

            this.errorMessage =
              'Failed to update product status.';

          }

          this.cdr.detectChanges();

        }

      });

  }

  deleteProduct(id: number): void {

    const product =
      this.products.find(
        p => p.id === id
      );

    if (!product) {
      return;
    }

    this.selectedProductId = id;

    this.selectedProductName =
      product.name;

    this.showDeleteDialog = true;

  }

  confirmDelete(): void {

    if (
      this.selectedProductId === null
    ) {

      return;

    }

    const id =
      this.selectedProductId;

    this.errorMessage = '';
    this.successMessage = '';

    this.productService
      .deleteProduct(id)
      .subscribe({

        next: () => {

          this.products =
            this.products.filter(
              p => p.id !== id
            );

          this.applyFilters();

          this.successMessage =
            'Product deleted successfully.';

          this.closeDeleteDialog();

          this.cdr.detectChanges();

        },

        error: error => {

          if (error.status === 401) {

            this.errorMessage =
              'Unauthorized. Please login again.';

          } else if (error.status === 403) {

            this.errorMessage =
              'You do not have permission to delete this product.';

          } else if (error.status === 404) {

            this.errorMessage =
              'Product not found.';

          } else {

            this.errorMessage =
              'Failed to delete product. Please try again.';

          }

          this.closeDeleteDialog();

          this.cdr.detectChanges();

        }

      });

  }

  closeDeleteDialog(): void {

    this.showDeleteDialog = false;

    this.selectedProductId = null;

    this.selectedProductName = '';

  }

}