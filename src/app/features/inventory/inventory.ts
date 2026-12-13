import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import {
  DatePipe,
  DecimalPipe
} from '@angular/common';

import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  ProductService,
  StockAdjustment,
  InventoryHistory
} from '../../core/services/product.service';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [
    DecimalPipe,
    DatePipe,
    FormsModule
  ],
  templateUrl: './inventory.html',
  styleUrl: './inventory.css'
})
export class Inventory implements OnInit {

  products: any[] = [];
  filteredProducts: any[] = [];

  searchText = '';
  selectedStatus = '';

  selectedProduct: any = null;
  adjustmentType: 'increase' | 'decrease' = 'increase';
  adjustmentQuantity: number | null = null;
  adjustmentReason = '';

  isAdjustmentModalOpen = false;
  isSavingAdjustment = false;

  historyProduct: any = null;
  inventoryHistory: InventoryHistory[] = [];
  isHistoryModalOpen = false;
  isHistoryLoading = false;
  historyErrorMessage = '';

  successMessage = '';
  adjustmentErrorMessage = '';

  isLoading = false;
  errorMessage = '';

  constructor(
    private productService: ProductService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: response => {
        this.products = response;
        this.filteredProducts = [...response];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Failed to load inventory:', error);
        this.errorMessage = 'Failed to load inventory. Please try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredProducts = this.products.filter(product => {
      const name = (product.name || '').toLowerCase();
      const brand = (
        product.brandName ||
        product.brand ||
        ''
      ).toLowerCase();

      const status = this.getStockStatus(product.stock);

      return (
        (!search ||
          name.includes(search) ||
          brand.includes(search)) &&
        (!this.selectedStatus ||
          status === this.selectedStatus)
      );
    });
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedStatus = '';
    this.filteredProducts = [...this.products];
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get totalStock(): number {
    return this.products.reduce(
      (total, product) => total + (product.stock || 0),
      0
    );
  }

  get lowStockCount(): number {
    return this.products.filter(
      product => product.stock > 0 && product.stock <= 5
    ).length;
  }

  get outOfStockCount(): number {
    return this.products.filter(
      product => (product.stock || 0) === 0
    ).length;
  }

  get inventoryValue(): number {
    return this.products.reduce(
      (total, product) =>
        total + (product.price || 0) * (product.stock || 0),
      0
    );
  }

  getStockStatus(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock <= 5) return 'Low Stock';
    return 'In Stock';
  }

  // STOCK ADJUSTMENT

  openStockModal(
    product: any,
    type: 'increase' | 'decrease'
  ): void {
    this.selectedProduct = product;
    this.adjustmentType = type;
    this.adjustmentQuantity = null;
    this.adjustmentReason = '';
    this.adjustmentErrorMessage = '';
    this.isAdjustmentModalOpen = true;
  }

  closeStockModal(): void {
    if (this.isSavingAdjustment) return;

    this.isAdjustmentModalOpen = false;
    this.selectedProduct = null;
    this.adjustmentQuantity = null;
    this.adjustmentReason = '';
    this.adjustmentErrorMessage = '';
  }

  saveStockAdjustment(): void {
    this.adjustmentErrorMessage = '';
    this.successMessage = '';

    if (!this.selectedProduct) {
      this.adjustmentErrorMessage = 'Product not selected.';
      return;
    }

    if (
      this.adjustmentQuantity === null ||
      this.adjustmentQuantity <= 0
    ) {
      this.adjustmentErrorMessage =
        'Please enter a quantity greater than zero.';
      return;
    }

    if (!Number.isInteger(this.adjustmentQuantity)) {
      this.adjustmentErrorMessage =
        'Quantity must be a whole number.';
      return;
    }

    if (
      this.adjustmentType === 'decrease' &&
      this.adjustmentQuantity > this.selectedProduct.stock
    ) {
      this.adjustmentErrorMessage =
        'Decrease quantity cannot be greater than current stock.';
      return;
    }

    const adjustment: StockAdjustment = {
      quantity: this.adjustmentQuantity,
      reason: this.adjustmentReason.trim()
    };

    this.isSavingAdjustment = true;

    const request$ =
      this.adjustmentType === 'increase'
        ? this.productService.increaseStock(
            this.selectedProduct.id,
            adjustment
          )
        : this.productService.decreaseStock(
            this.selectedProduct.id,
            adjustment
          );

    request$.subscribe({
      next: () => {
        const name = this.selectedProduct.name;
        const action =
          this.adjustmentType === 'increase'
            ? 'increased'
            : 'decreased';

        this.isSavingAdjustment = false;
        this.isAdjustmentModalOpen = false;
        this.selectedProduct = null;
        this.adjustmentQuantity = null;
        this.adjustmentReason = '';

        this.successMessage =
          `Stock ${action} successfully for "${name}".`;

        this.loadInventory();

        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },

      error: error => {
        console.error('Stock adjustment failed:', error);

        this.isSavingAdjustment = false;

        if (error.status === 401) {
          this.adjustmentErrorMessage =
            'Unauthorized. Please login again.';
        } else if (error.status === 403) {
          this.adjustmentErrorMessage =
            'You do not have permission to adjust stock.';
        } else if (error.status === 404) {
          this.adjustmentErrorMessage =
            'Product not found.';
        } else if (error.error?.message) {
          this.adjustmentErrorMessage =
            error.error.message;
        } else {
          this.adjustmentErrorMessage =
            'Failed to update stock. Please try again.';
        }

        this.cdr.detectChanges();
      }
    });
  }

  // INVENTORY HISTORY

  openHistoryModal(product: any): void {
    this.historyProduct = product;
    this.inventoryHistory = [];
    this.historyErrorMessage = '';
    this.isHistoryModalOpen = true;
    this.isHistoryLoading = true;

    this.productService
      .getInventoryHistory(product.id)
      .subscribe({
        next: history => {
          this.inventoryHistory = history;
          this.isHistoryLoading = false;
          this.cdr.detectChanges();
        },
        error: error => {
          console.error(
            'Failed to load inventory history:',
            error
          );

          this.historyErrorMessage =
            'Failed to load inventory history.';

          this.isHistoryLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  closeHistoryModal(): void {
    if (this.isHistoryLoading) return;

    this.isHistoryModalOpen = false;
    this.historyProduct = null;
    this.inventoryHistory = [];
    this.historyErrorMessage = '';
  }

  viewProduct(id: number): void {
    this.router.navigate(['/products', id]);
  }
}