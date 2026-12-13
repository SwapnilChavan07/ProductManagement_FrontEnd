import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Brand,
  BrandService
} from '../../core/services/brand.service';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './brands.html',
  styleUrl: './brands.css'
})
export class Brands implements OnInit {

  brands: Brand[] = [];
  filteredBrands: Brand[] = [];

  searchText = '';

  isLoading = false;
  isFormOpen = false;
  isEditMode = false;
  isSaving = false;

  selectedBrandId: number | null = null;

  errorMessage = '';
  successMessage = '';

  brandForm = {
    name: '',
    description: ''
  };

  constructor(
    private brandService: BrandService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBrands();
  }

  loadBrands(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.brandService.getBrands().subscribe({

      next: (response) => {

        this.brands = response;
        this.filteredBrands = [...response];

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to load brands:',
          error
        );

        this.errorMessage =
          'Failed to load brands. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }

    });
  }

  applySearch(): void {

    const search = this.searchText
      .trim()
      .toLowerCase();

    this.filteredBrands = this.brands.filter(
      brand =>
        brand.name
          .toLowerCase()
          .includes(search)
    );
  }

  openAddForm(): void {

    this.isEditMode = false;
    this.selectedBrandId = null;

    this.brandForm = {
      name: '',
      description: ''
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.isFormOpen = true;
  }

  openEditForm(id: number): void {

    this.isEditMode = true;
    this.selectedBrandId = id;

    this.errorMessage = '';
    this.successMessage = '';

    this.brandService.getBrandById(id).subscribe({

      next: (brand) => {

        this.brandForm = {
          name: brand.name ?? '',
          description: brand.description ?? ''
        };

        this.isFormOpen = true;
        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to load brand:',
          error
        );

        this.errorMessage =
          'Failed to load brand details.';

        this.cdr.detectChanges();
      }

    });
  }

  closeForm(): void {

    if (this.isSaving) {
      return;
    }

    this.isFormOpen = false;
    this.errorMessage = '';
  }

  saveBrand(): void {

    this.errorMessage = '';
    this.successMessage = '';

    const name = this.brandForm.name.trim();

    if (!name) {
      this.errorMessage =
        'Brand name is required.';
      return;
    }

    this.brandForm.name = name;
    this.isSaving = true;

    if (this.isEditMode && this.selectedBrandId) {

      this.brandService.updateBrand(
        this.selectedBrandId,
        this.brandForm
      ).subscribe({

        next: () => {

          this.isSaving = false;
          this.isFormOpen = false;

          this.successMessage =
            'Brand updated successfully.';

          this.loadBrands();
        },

        error: (error) => {

          console.error(
            'Failed to update brand:',
            error
          );

          this.isSaving = false;

          this.handleSaveError(error);
        }

      });

      return;
    }

    this.brandService.createBrand(
      this.brandForm
    ).subscribe({

      next: () => {

        this.isSaving = false;
        this.isFormOpen = false;

        this.successMessage =
          'Brand created successfully.';

        this.loadBrands();
      },

      error: (error) => {

        console.error(
          'Failed to create brand:',
          error
        );

        this.isSaving = false;

        this.handleSaveError(error);
      }

    });
  }

  deleteBrand(id: number): void {

    const brand = this.brands.find(
      item => item.id === id
    );

    if (!brand) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${brand.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.brandService.deleteBrand(id).subscribe({

      next: () => {

        this.brands = this.brands.filter(
          item => item.id !== id
        );

        this.applySearch();

        this.successMessage =
          'Brand deleted successfully.';

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to delete brand:',
          error
        );

        if (error.status === 401) {
          this.errorMessage =
            'Unauthorized. Please login again.';
        } else if (error.status === 403) {
          this.errorMessage =
            'You do not have permission to delete this brand.';
        } else if (error.status === 404) {
          this.errorMessage =
            'Brand not found.';
        } else {
          this.errorMessage =
            'Failed to delete brand. Please try again.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  toggleBrandStatus(brand: Brand): void {

    const newStatus = !brand.isActive;

    this.brandService
      .updateBrandStatus(
        brand.id,
        newStatus
      )
      .subscribe({

        next: () => {

          brand.isActive = newStatus;

          this.successMessage = newStatus
            ? 'Brand activated successfully.'
            : 'Brand deactivated successfully.';

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to update brand status:',
            error
          );

          if (error.status === 401) {
            this.errorMessage =
              'Unauthorized. Please login again.';
          } else if (error.status === 403) {
            this.errorMessage =
              'You do not have permission to change brand status.';
          } else {
            this.errorMessage =
              'Failed to update brand status.';
          }

          this.cdr.detectChanges();
        }

      });
  }

  private handleSaveError(error: any): void {

    if (error.status === 401) {
      this.errorMessage =
        'Unauthorized. Please login again.';
    } else if (error.status === 403) {
      this.errorMessage =
        'You do not have permission to save this brand.';
    } else if (error.status === 409) {
      this.errorMessage =
        'A brand with this name already exists.';
    } else {
      this.errorMessage =
        'Failed to save brand. Please try again.';
    }

    this.cdr.detectChanges();
  }
}