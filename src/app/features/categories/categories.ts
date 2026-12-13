import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Category,
  CategoryService
} from '../../core/services/category.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {

  categories: Category[] = [];
  filteredCategories: Category[] = [];

  searchText = '';

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  isFormOpen = false;
  isEditMode = false;

  selectedCategoryId: number | null = null;

  categoryForm = {
    name: '',
    description: ''
  };

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  // =========================================
  // LOAD CATEGORIES
  // =========================================

  loadCategories(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({

      next: (response) => {

        console.log('Categories:', response);

        this.categories = response;
        this.filteredCategories = [...response];

        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to load categories:',
          error
        );

        this.errorMessage =
          'Failed to load categories. Please try again.';

        this.isLoading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // =========================================
  // SEARCH
  // =========================================

  applySearch(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();

    this.filteredCategories =
      this.categories.filter(category =>
        category.name
          .toLowerCase()
          .includes(search)
      );
  }

  clearSearch(): void {

    this.searchText = '';

    this.filteredCategories =
      [...this.categories];
  }

  // =========================================
  // ADD CATEGORY
  // =========================================

  openAddForm(): void {

    this.isEditMode = false;

    this.selectedCategoryId = null;

    this.categoryForm = {
      name: '',
      description: ''
    };

    this.errorMessage = '';

    this.isFormOpen = true;
  }

  // =========================================
  // EDIT CATEGORY
  // =========================================

  openEditForm(categoryId: number): void {

    this.isEditMode = true;

    this.selectedCategoryId = categoryId;

    this.errorMessage = '';

    this.categoryForm = {
      name: '',
      description: ''
    };

    this.isFormOpen = true;

    this.categoryService
      .getCategoryById(categoryId)
      .subscribe({

        next: (category) => {

          console.log(
            'Category loaded for edit:',
            category
          );

          this.categoryForm = {
            name: category.name ?? '',
            description: category.description ?? ''
          };

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to load category:',
            error
          );

          this.errorMessage =
            'Failed to load category details.';

          this.isFormOpen = false;

          this.cdr.detectChanges();
        }

      });
  }

  // =========================================
  // CLOSE FORM
  // =========================================

  closeForm(): void {

    if (this.isSaving) {
      return;
    }

    this.isFormOpen = false;

    this.isEditMode = false;

    this.selectedCategoryId = null;

    this.errorMessage = '';
  }

  // =========================================
  // SAVE CATEGORY
  // =========================================

  saveCategory(): void {

    this.errorMessage = '';
    this.successMessage = '';

    const name =
      this.categoryForm.name.trim();

    const description =
      this.categoryForm.description.trim();

    // Validation

    if (!name) {

      this.errorMessage =
        'Category name is required.';

      return;
    }

    this.isSaving = true;

    const category = {
      name: name,
      description: description
    };

    // =========================================
    // UPDATE CATEGORY
    // =========================================

    if (
      this.isEditMode &&
      this.selectedCategoryId !== null
    ) {

      this.categoryService
        .updateCategory(
          this.selectedCategoryId,
          category
        )
        .subscribe({

          next: (response) => {

            console.log(
              'Category updated:',
              response
            );

            this.isSaving = false;

            this.isFormOpen = false;

            this.isEditMode = false;

            this.selectedCategoryId = null;

            this.successMessage =
              'Category updated successfully.';

            this.loadCategories();

            this.cdr.detectChanges();
          },

          error: (error) => {

            console.error(
              'Failed to update category:',
              error
            );

            this.isSaving = false;

            if (error.status === 401) {

              this.errorMessage =
                'Unauthorized. Please login again.';

            } else if (error.status === 403) {

              this.errorMessage =
                'You do not have permission to update categories.';

            } else if (error.status === 404) {

              this.errorMessage =
                'Category not found.';

            } else {

              this.errorMessage =
                'Failed to update category. Please try again.';
            }

            this.cdr.detectChanges();
          }

        });

      return;
    }

    // =========================================
    // CREATE CATEGORY
    // =========================================

    this.categoryService
      .createCategory(category)
      .subscribe({

        next: (response) => {

          console.log(
            'Category created:',
            response
          );

          this.isSaving = false;

          this.isFormOpen = false;

          this.successMessage =
            'Category created successfully.';

          this.loadCategories();

          this.cdr.detectChanges();
        },

        error: (error) => {

          console.error(
            'Failed to create category:',
            error
          );

          this.isSaving = false;

          if (error.status === 401) {

            this.errorMessage =
              'Unauthorized. Please login again.';

          } else if (error.status === 403) {

            this.errorMessage =
              'Only Admin users can create categories.';

          } else if (error.status === 400) {

            this.errorMessage =
              'Invalid category details.';

          } else {

            this.errorMessage =
              'Failed to create category. Please try again.';
          }

          this.cdr.detectChanges();
        }

      });
  }

  deleteCategory(id: number): void {

    const category = this.categories.find(
      item => item.id === id
    );

    if (!category) {
      return;
    }

    const confirmed = confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.categoryService.deleteCategory(id).subscribe({

      next: () => {

        this.categories =
          this.categories.filter(
            item => item.id !== id
          );

        this.applySearch();

        this.successMessage =
          'Category deleted successfully.';

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to delete category:',
          error
        );

        if (error.status === 401) {
          this.errorMessage =
            'Unauthorized. Please login again.';
        }
        else if (error.status === 403) {
          this.errorMessage =
            'You do not have permission to delete this category.';
        }
        else if (error.status === 404) {
          this.errorMessage =
            'Category not found.';
        }
        else {
          this.errorMessage =
            'Failed to delete category. Please try again.';
        }

        this.cdr.detectChanges();
      }

    });
  }

  toggleCategoryStatus(category: Category): void {

  const newStatus = !category.isActive;

  this.categoryService
    .updateCategoryStatus(category.id, newStatus)
    .subscribe({

      next: () => {

        category.isActive = newStatus;

        this.successMessage = newStatus
          ? 'Category activated successfully.'
          : 'Category deactivated successfully.';

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to update category status:',
          error
        );

        if (error.status === 401) {
          this.errorMessage =
            'Unauthorized. Please login again.';
        } else if (error.status === 403) {
          this.errorMessage =
            'You do not have permission to change category status.';
        } else {
          this.errorMessage =
            'Failed to update category status.';
        }

        this.cdr.detectChanges();
      }

    });
}

}