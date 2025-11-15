import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReviewerService {
  private apiUrl = 'https://localhost:7122/api/Reviewer';

  constructor(private http: HttpClient) {}

  getAllReviewers(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  getReviewer(reviewerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${reviewerId}`);
  }

  getReviewsByReviewer(reviewerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${reviewerId}/reviews`);
  }

  createReviewer(reviewer: any): Observable<any> {
    return this.http.post(this.apiUrl, reviewer);
  }

  updateReviewer(reviewerId: number, reviewer: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${reviewerId}`, reviewer);
  }

  deleteReviewer(reviewerId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${reviewerId}`);
  }
}