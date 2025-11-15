import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ReviewerService } from '../service/reviewer.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reviewer',
  standalone: true,
  imports: [HttpClientModule,CommonModule,FormsModule],
  templateUrl: './reviewer.component.html',
  styleUrl: './reviewer.component.css'
})
export class ReviewerComponent implements OnInit{
  reviewers: any[] = [];
  newReviewer: any = {
    firstName: '',
    lastName: ''
  };
  selectedReviewer: any = null;
  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  editingFirstName: string = '';
  editingLastName: string = '';
  

  constructor(
    private reviewerService: ReviewerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadReviewers();
  }

  loadReviewers(): void {
    this.reviewerService.getAllReviewers().subscribe({
      next: (reviewers) => {
        this.reviewers = reviewers;
        this.successMessage = 'Reviewers loaded successfully!';
        this.errorMessage = '';
        console.log('Reviewers:', reviewers);
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load reviewers.';
        console.error('Error loading reviewers:', err);
        this.cdr.detectChanges();
      }
    });
  }

  isLastNameValid(lastName: string, reviewerId?: number): boolean {
    if (!lastName) return false;
    const trimmedLastName = lastName.trim().toUpperCase();
    return !this.reviewers.some(
      reviewer =>
        reviewer.lastName.toUpperCase() === trimmedLastName &&
        (!reviewerId || reviewer.id !== reviewerId)
    );
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedReviewer = null;
    this.resetForm();
  }
  resetForm(): void {
    this.newReviewer = {
      firstName: '',
      lastName: ''
    };
    this.editingFirstName = '';
    this.editingLastName = '';
  }
  

  createReviewer(): void {
    if (!this.editingFirstName || !this.editingLastName) {
      this.errorMessage = 'Please fill all fields to create a reviewer.';
      return;
    }
  
    if (!this.isLastNameValid(this.editingLastName)) {
      this.errorMessage = 'A reviewer with this last name already exists.';
      return;
    }
  
    this.isLoading = true;
  
    const reviewerData = {
      firstName: this.editingFirstName,
      lastName: this.editingLastName
    };
  
    this.reviewerService.createReviewer(reviewerData).subscribe({
      next: (response) => {
        this.successMessage = 'Reviewer created successfully!';
        this.reviewers.push(response);
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 422) {
          this.errorMessage = err.error?.errors?.['']?.[0] || 'Reviewer with this last name already exists.';
        } else {
          this.errorMessage = 'Failed to create reviewer: ' + (err.error?.message || err.message);
        }
        console.error('Error creating reviewer:', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  selectReviewer(reviewerId: number): void {
    this.reviewerService.getReviewer(reviewerId).subscribe({
      next: (reviewer) => {
        this.selectedReviewer = {
          id: reviewer.id
        };
        this.editingFirstName = reviewer.firstName;
        this.editingLastName = reviewer.lastName;
        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load reviewer details.';
        console.error('Error loading reviewer:', err);
      }
    });
  }
  

  updateReviewer(): void {
    if (!this.editingFirstName || !this.editingLastName) {
      this.errorMessage = 'Please fill all fields to update the reviewer.';
      return;
    }
  
    if (!this.isLastNameValid(this.editingLastName, this.selectedReviewer.id)) {
      this.errorMessage = 'A reviewer with this last name already exists.';
      return;
    }
  
    this.isLoading = true;
    const reviewerData = {
      id: this.selectedReviewer.id,
      firstName: this.editingFirstName,
      lastName: this.editingLastName
    };
  
    this.reviewerService.updateReviewer(this.selectedReviewer.id, reviewerData).subscribe({
      next: () => {
        this.successMessage = 'Reviewer updated successfully!';
        this.loadReviewers();
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to update reviewer.';
        this.isLoading = false;
        console.error('Error updating reviewer:', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  deleteReviewer(reviewerId: number): void {
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this reviewer!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, keep it'
      }).then((result) => {
        if (result.isConfirmed) {
          this.reviewerService.deleteReviewer(reviewerId).subscribe({
            next: () => {
              this.successMessage = 'Reviewer deleted successfully!';
              this.reviewers = this.reviewers.filter(r => r.id !== reviewerId);
              this.cdr.detectChanges();
              setTimeout(() => this.clearMessages(), 3000);
            },
            error: (err) => {
              this.errorMessage = 'Failed to delete reviewer.';
              console.error('Error deleting reviewer:', err);
              this.cdr.detectChanges();
            }
          });
        }
      });
    });
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}