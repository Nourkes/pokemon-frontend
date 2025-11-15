import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ReviewService } from '../service/review.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PokemonService } from '../service/pokemon.service';
import { ReviewerService } from '../service/reviewer.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [HttpClientModule,CommonModule,FormsModule],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css'
})
export class ReviewComponent implements OnInit {
  reviews: any[] = [];
  pokemons: any[] = [];
  reviewers: any[] = [];
  editingTitle: string = '';
editingText: string = '';
editingRating: number | null = null;
editingPokemonId: number | null = null;
editingReviewerId: number | null = null;


  newReview: any = {
    title: '',
    text: '',
    rating: null,
    pokemonId: null,
    reviewerId: null
  };

  selectedReview: any = null;


  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private reviewService: ReviewService,
    private pokemonService: PokemonService,
    private reviewerService: ReviewerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    Promise.all([
      this.loadPokemons().toPromise(),
      this.loadReviewers().toPromise()
    ]).then(() => {
      this.loadReviews();
    }).catch(err => {
      this.errorMessage = 'Failed to initialize data.';
      console.error('Initialization error:', err);
      this.cdr.detectChanges();
    });
  }

  loadPokemons(): Observable<any> {
    return new Observable(observer => {
      this.pokemonService.getAllPokemons().subscribe({
        next: (data) => {
          this.pokemons = data;
          observer.next(data);
          observer.complete();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = 'Failed to load Pokémon.';
          observer.error(err);
          this.cdr.detectChanges();
        }
      });
    });
  }

  loadReviewers(): Observable<any> {
    return new Observable(observer => {
      this.reviewerService.getAllReviewers().subscribe({
        next: (data) => {
          this.reviewers = data;
          observer.next(data);
          observer.complete();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = 'Failed to load reviewers.';
          observer.error(err);
          this.cdr.detectChanges();
        }
      });
    });
  }

  loadReviews(): void {
    this.reviewService.getAllReviews().subscribe({
      next: (reviews) => {
        this.reviews = reviews;
        this.successMessage = 'Reviews loaded successfully!';
        this.errorMessage = '';
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load reviews.';
        this.cdr.detectChanges();
      }
    });
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedReview = null;
    this.resetForm();
  }

  resetForm(): void {
    this.newReview = {
      title: '',
      text: '',
      rating: null,
      pokemonId: null,
      reviewerId: null
    };
    this.editingTitle = '';
    this.editingText = '';
    this.editingRating = null;
    this.editingPokemonId = null;
    this.editingReviewerId = null;
  }

  createReview(): void {
    if (!this.editingTitle || !this.editingText || !this.editingRating || !this.editingPokemonId || !this.editingReviewerId) {
      this.errorMessage = 'Please fill all fields to create a review.';
      return;
    }
  
    this.isLoading = true;
  
    const reviewData = {
      title: this.editingTitle,
      text: this.editingText,
      rating: this.editingRating
    };
  
    this.reviewService.createReview(this.editingReviewerId, this.editingPokemonId, reviewData).subscribe({
      next: (response) => {
        this.successMessage = 'Review created successfully!';
        this.reviews.push(response);
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to create review: ' + (err.error?.message || err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
  

  selectReview(reviewId: number): void {
    this.reviewService.getReview(reviewId).subscribe({
      next: (review) => {
        this.selectedReview = { id: review.id };
        this.editingTitle = review.title;
        this.editingText = review.text;
        this.editingRating = review.rating;
        this.editingPokemonId = review.pokemonId;
        this.editingReviewerId = review.reviewerId;
        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load review details.';
        this.cdr.detectChanges();
      }
    });
  }

  updateReview(): void {
    if (!this.editingTitle || !this.editingText || !this.editingRating || !this.editingPokemonId || !this.editingReviewerId) {
      this.errorMessage = 'Please fill all fields to update the review.';
      return;
    }
  
    this.isLoading = true;
  
    const reviewData = {
      id: this.selectedReview.id,
      title: this.editingTitle,
      text: this.editingText,
      rating: this.editingRating,
      pokemonId: this.editingPokemonId,
      reviewerId: this.editingReviewerId
    };
  
    this.reviewService.updateReview(this.selectedReview.id, reviewData).subscribe({
      next: () => {
        this.successMessage = 'Review updated successfully!';
        this.loadReviews();
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to update review.';
        this.isLoading = false;
        console.error('Error updating review:', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  deleteReview(reviewId: number): void {
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this review!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, keep it'
      }).then((result) => {
        if (result.isConfirmed) {
          this.reviewService.deleteReview(reviewId).subscribe({
            next: () => {
              this.successMessage = 'Review deleted successfully!';
              this.reviews = this.reviews.filter(r => r.id !== reviewId);
              this.cdr.detectChanges();
              setTimeout(() => this.clearMessages(), 3000);
            },
            error: (err) => {
              this.errorMessage = 'Failed to delete review.';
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

  getPokemonName(review: any): string {
    const pokemon = this.pokemons.find(p => p.id === review.pokemonId);
    return pokemon ? pokemon.name : 'N/A';
  }

  getReviewerName(review: any): string {
    const reviewer = this.reviewers.find(r => r.id === review.reviewerId);
    return reviewer ? `${reviewer.firstName} ${reviewer.lastName}` : 'N/A';
  }
}