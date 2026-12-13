
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Toast } from '../../../shared/toast/toast';
import { UnsavedChanges } from '../../../core/guards/unsaved-changes.guard';

import {
  ProductService,
  CreateProduct
} from '../../../core/services/product.service';

import {
  BrandService,
  Brand
} from '../../../core/services/brand.service';

import {
  CategoryService,
  Category
} from '../../../core/services/category.service';

import {
  SupplierService,
  Supplier
} from '../../../core/services/supplier.service';

@Component({
  selector: 'app-add-product',
  standalone: true,
  imports: [FormsModule, Toast],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css'
})
export class AddProduct implements OnInit, UnsavedChanges {

  isSaving = false;
  errorMessage = '';
  successMessage = '';

  brands: Brand[] = [];
  categories: Category[] = [];
  suppliers: Supplier[] = [];

  product = {
    name: '',
    description: '',
    price: null as number | null,
    stock: null as number | null,
    brandId: null as number | null,
    categoryId: null as number | null,
    supplierId: null as number | null
  };

  hasUnsavedChanges(): boolean {
  return !!(
    this.product.name ||
    this.product.description ||
    this.product.price !== null ||
    this.product.stock !== null ||
    this.product.brandId !== null ||
    this.product.categoryId !== null ||
    this.product.supplierId !== null
  );
}

  constructor(
    private productService: ProductService,
    private brandService: BrandService,
    private categoryService: CategoryService,
    private supplierService: SupplierService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadClassificationData();
  }

  loadClassificationData(): void {
    forkJoin({
      brands: this.brandService.getBrands(),
      categories: this.categoryService.getCategories(),
      suppliers: this.supplierService.getSuppliers()
    }).subscribe({
      next: result => {
        this.brands = result.brands.filter(x => x.isActive);
        this.categories = result.categories.filter(
          x => x.isActive !== false
        );
        this.suppliers = result.suppliers.filter(x => x.isActive);
      },
      error: error => {
        console.error('Failed to load classification data:', error);
        this.errorMessage =
          'Failed to load brands, categories or suppliers.';
      }
    });
  }

  onSubmit(form: NgForm): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const productData: CreateProduct = {
      name: this.product.name.trim(),
      description: this.product.description.trim(),
      price: this.product.price!,
      stock: this.product.stock!,
      brandId: this.product.brandId!,
      categoryId: this.product.categoryId!,
      supplierId: this.product.supplierId
    };

    this.isSaving = true;

    this.productService.createProduct(productData).subscribe({
      next: response => {
        console.log('Product created successfully:', response);
        this.isSaving = false;
        this.successMessage = 'Product created successfully.';

        setTimeout(() => {
          this.router.navigate(['/products']);
        }, 1000);
      },
      error: error => {
        console.error('Create product failed:', error);
        this.isSaving = false;

        if (error.status === 400) {
          this.errorMessage =
            error?.error?.detail ||
            'Please check the product information.';
        } else if (error.status === 401) {
          this.errorMessage = 'Please login again.';
        } else if (error.status === 403) {
          this.errorMessage =
            'You do not have permission to create products.';
        } else if (error.status === 500) {
          this.errorMessage =
            'Server error. Please try again later.';
        } else {
          this.errorMessage =
            'Unable to create product. Please try again.';
        }
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}