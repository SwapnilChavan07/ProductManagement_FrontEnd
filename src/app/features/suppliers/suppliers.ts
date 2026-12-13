import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Supplier,
  SupplierService
} from '../../core/services/supplier.service';

@Component({
  selector: 'app-suppliers',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './suppliers.html',
  styleUrl: './suppliers.css'
})
export class Suppliers implements OnInit {

  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];

  searchText = '';

  isLoading = false;
  isSaving = false;

  showForm = false;
  isEditMode = false;

  selectedSupplierId: number | null = null;

  errorMessage = '';
  successMessage = '';

  supplier = {
    name: '',
    email: '',
    phone: '',
    address: ''
  };

  constructor(
    private supplierService: SupplierService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSuppliers();
  }

  loadSuppliers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.supplierService.getSuppliers().subscribe({
      next: response => {
        this.suppliers = response;
        this.filteredSuppliers = [...response];

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Failed to load suppliers:', error);

        this.errorMessage =
          error.status === 401 || error.status === 403
            ? 'You do not have permission to view suppliers.'
            : 'Failed to load suppliers. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applySearch(): void {
    const search = this.searchText
      .trim()
      .toLowerCase();

    this.filteredSuppliers =
      this.suppliers.filter(supplier =>
        supplier.name.toLowerCase().includes(search) ||
        supplier.email.toLowerCase().includes(search) ||
        supplier.phone.toLowerCase().includes(search)
      );
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.selectedSupplierId = null;

    this.supplier = {
      name: '',
      email: '',
      phone: '',
      address: ''
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showForm = true;
  }

  openEditForm(id: number): void {
    this.isEditMode = true;
    this.selectedSupplierId = id;

    this.errorMessage = '';
    this.successMessage = '';

    this.supplierService.getSupplierById(id).subscribe({
      next: response => {
        this.supplier = {
          name: response.name,
          email: response.email,
          phone: response.phone,
          address: response.address
        };

        this.showForm = true;
        this.cdr.detectChanges();
      },

      error: error => {
        console.error('Failed to load supplier:', error);
        this.errorMessage =
          'Failed to load supplier details.';
      }
    });
  }

  closeForm(): void {
    if (this.isSaving) {
      return;
    }

    this.showForm = false;
    this.selectedSupplierId = null;
  }

  saveSupplier(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.supplier.name.trim()) {
      this.errorMessage = 'Supplier name is required.';
      return;
    }

    if (!this.supplier.email.trim()) {
      this.errorMessage = 'Email is required.';
      return;
    }

    if (!this.supplier.phone.trim()) {
      this.errorMessage = 'Phone number is required.';
      return;
    }

    this.isSaving = true;

    if (this.isEditMode && this.selectedSupplierId) {

      this.supplierService
        .updateSupplier(
          this.selectedSupplierId,
          this.supplier
        )
        .subscribe({
          next: () => {
            this.isSaving = false;
            this.successMessage =
              'Supplier updated successfully.';

            this.showForm = false;
            this.loadSuppliers();
          },

          error: error => {
            console.error(
              'Failed to update supplier:',
              error
            );

            this.isSaving = false;
            this.errorMessage =
              'Failed to update supplier.';
          }
        });

      return;
    }

    this.supplierService
      .createSupplier(this.supplier)
      .subscribe({
        next: () => {
          this.isSaving = false;
          this.successMessage =
            'Supplier created successfully.';

          this.showForm = false;
          this.loadSuppliers();
        },

        error: error => {
          console.error(
            'Failed to create supplier:',
            error
          );

          this.isSaving = false;
          this.errorMessage =
            error.status === 409
              ? 'Supplier already exists.'
              : 'Failed to create supplier.';
        }
      });
  }

  deleteSupplier(id: number): void {
    const supplier =
      this.suppliers.find(s => s.id === id);

    if (!supplier) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${supplier.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.supplierService
      .deleteSupplier(id)
      .subscribe({
        next: () => {
          this.successMessage =
            'Supplier deleted successfully.';

          this.loadSuppliers();
        },

        error: error => {
          console.error(
            'Failed to delete supplier:',
            error
          );

          this.errorMessage =
            'Failed to delete supplier.';
        }
      });
  }

  toggleStatus(supplier: Supplier): void {
    this.supplierService
      .updateStatus(
        supplier.id,
        !supplier.isActive
      )
      .subscribe({
        next: () => {
          supplier.isActive = !supplier.isActive;

          this.successMessage =
            'Supplier status updated successfully.';

          this.cdr.detectChanges();
        },

        error: error => {
          console.error(
            'Failed to update supplier status:',
            error
          );

          this.errorMessage =
            'Failed to update supplier status.';
        }
      });
  }
}