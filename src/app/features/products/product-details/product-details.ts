import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetails implements OnInit {

  product: any = null;

  isLoading = false;
  errorMessage = '';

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

    const productId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!productId) {
      this.errorMessage = 'Invalid product ID.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProductById(productId).subscribe({

      next: (response) => {

        console.log('Product details:', response);

        this.product = response;
        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Failed to load product:', error);

        if (error.status === 404) {
          this.errorMessage =
            'Product not found.';
        } else if (error.status === 401) {
          this.errorMessage =
            'Please login again.';
        } else {
          this.errorMessage =
            'Failed to load product details.';
        }

        this.product = null;
        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}