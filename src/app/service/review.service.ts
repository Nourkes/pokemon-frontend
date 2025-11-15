import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'https://localhost:7122/api/Review';

  constructor(private http: HttpClient) {}

  // Get all reviews
  getAllReviews(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Get a review by ID
  getReview(reviewId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${reviewId}`);
  }

  // Get reviews for a pokemon
  getReviewsForPokemon(pokeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/pokemon/${pokeId}`);
  }

  // Create a review
  createReview(reviewerId: number, pokeId: number, review: any): Observable<any> {
    const params = new HttpParams()
      .set('reviewerId', reviewerId.toString())
      .set('pokeId', pokeId.toString());
    return this.http.post(this.apiUrl, review, { params });
  }

  // Update a review
  updateReview(reviewId: number, review: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${reviewId}`, review);
  }

  // Delete a review
  deleteReview(reviewId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${reviewId}`);
  }
}