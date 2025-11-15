import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = 'https://localhost:7122/api/Category';

  constructor(private http: HttpClient) {}

  // Get all categories
  getAllCategories(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Get a category by ID
  getCategory(categoryId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${categoryId}`);
  }

  // Get pokemons by category
  getPokemonByCategory(categoryId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/pokemon/${categoryId}`);
  }

  // Create a category
  createCategory(category: any): Observable<any> {
    return this.http.post(this.apiUrl, category);
  }

  // Update a category
  updateCategory(categoryId: number, category: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${categoryId}`, category);
  }

  // Delete a category
  deleteCategory(categoryId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${categoryId}`);
  }
}