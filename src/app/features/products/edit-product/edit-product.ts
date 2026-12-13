import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-edit-product',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.css'
})
export class EditProduct implements OnInit {

  productId!: number;

  product = {
    name: '',
    description: '',
    price: 0,
    stock: 0,
    brandId: null as number | null
  };

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProduct();
  }

  loadProduct(): void {

    this.productId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!this.productId) {
      this.errorMessage = 'Invalid product ID.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProductById(this.productId).subscribe({

      next: (response) => {

        console.log('Product loaded:', response);

        this.product = {
          name: response.name ?? '',
          description: response.description ?? '',
          price: response.price ?? 0,
          stock: response.stock ?? 0,
          brandId: response.brandId ?? null
        };

        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Failed to load product:', error);

        if (error.status === 404) {
          this.errorMessage = 'Product not found.';
        } else if (error.status === 401) {
          this.errorMessage = 'Please login again.';
        } else if (error.status === 403) {
          this.errorMessage =
            'You do not have permission to edit this product.';
        } else {
          this.errorMessage =
            'Failed to load product details.';
        }

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  updateProduct(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.product.name.trim()) {
      this.errorMessage = 'Product name is required.';
      return;
    }

    this.isSaving = true;

    this.productService
      .updateProduct(this.productId, this.product)
      .subscribe({

        next: (response) => {

          console.log('Product updated:', response);

          this.isSaving = false;

          this.successMessage =
            'Product updated successfully.';

          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/products']);
          }, 1000);
        },

        error: (error) => {

          console.error('Failed to update product:', error);

          this.isSaving = false;

          if (error.status === 404) {
            this.errorMessage = 'Product not found.';
          } else if (error.status === 401) {
            this.errorMessage = 'Please login again.';
          } else if (error.status === 403) {
            this.errorMessage =
              'You do not have permission to edit this product.';
          } else {
            this.errorMessage =
              'Failed to update product. Please try again.';
          }

          this.cdr.detectChanges();
        }

      });
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}