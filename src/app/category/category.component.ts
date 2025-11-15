import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CategoryService } from '../service/category.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [HttpClientModule,CommonModule,FormsModule],
  templateUrl: './category.component.html',
  styleUrl: './category.component.css'
})
export class CategoryComponent implements OnInit{
  categories: any[] = [];
  newCategory: any = {
    name: ''
  };
  selectedCategory: any = null;
  editingName: string = '';
  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        //this.successMessage = 'Categories loaded successfully!';
        this.errorMessage = '';
        console.log('Categories:', categories);
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load categories.';
        console.error('Error loading categories:', err);
        this.cdr.detectChanges();
      }
    });
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedCategory = null;
    this.resetForm();
  }

  resetForm(): void {
    this.newCategory = {
      name: ''
    };
    this.editingName = '';
  }

  createCategory(): void {
    if (!this.newCategory.name) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }

    this.isLoading = true;
    const categoryData = {
      name: this.newCategory.name
    };

    this.categoryService.createCategory(categoryData).subscribe({
      next: (response) => {
        //this.successMessage = 'Category created successfully!';
        this.categories.push(response);
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to create category: ' + (err.error?.message || err.message);
        this.isLoading = false;
        console.error('Error creating category:', err);
        this.cdr.detectChanges();
      }
    });
  }

  selectCategory(categoryId: number): void {
    this.categoryService.getCategory(categoryId).subscribe({
      next: (category) => {
        this.selectedCategory = { id: category.id };
        this.editingName = category.name;
        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load category details.';
        console.error('Error loading category:', err);
      }
    });
  }
  

  updateCategory(): void {
    if (!this.editingName) {
      this.errorMessage = 'Please enter a category name.';
      return;
    }
  
    this.isLoading = true;
    const categoryData = {
      id: this.selectedCategory.id,
      name: this.editingName
    };
  
    this.categoryService.updateCategory(this.selectedCategory.id, categoryData).subscribe({
      next: () => {
        //this.successMessage = 'Category updated successfully!';
        this.loadCategories();
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to update category.';
        this.isLoading = false;
        console.error('Error updating category:', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  deleteCategory(categoryId: number): void {
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this category!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, keep it'
      }).then((result) => {
        if (result.isConfirmed) {
          this.categoryService.deleteCategory(categoryId).subscribe({
            next: () => {
              //this.successMessage = 'Category deleted successfully!';
              this.categories = this.categories.filter(c => c.id !== categoryId);
              this.cdr.detectChanges();
              setTimeout(() => this.clearMessages(), 3000);
            },
            error: (err) => {
              this.errorMessage = 'Failed to delete category.';
              console.error('Error deleting category:', err);
              this.cdr.detectChanges();
            }
          });
        }
      });
    });
  }

  clearMessages(): void {
    //this.successMessage = '';
    //this.errorMessage = '';
  }
}
