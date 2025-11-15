import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OwnerService {
  private apiUrl = 'https://localhost:7122/api/Owner';

  constructor(private http: HttpClient) {}

  // Get all owners
  getAllOwners(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Get an owner by ID
  getOwner(ownerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${ownerId}`);
  }

  // Get pokemons by owner
  getPokemonByOwner(ownerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${ownerId}/pokemon`);
  }

  createOwner(countryId: number, ownerData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}?countryId=${countryId}`, ownerData, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Update an owner
  updateOwner(ownerId: number, owner: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${ownerId}`, owner);
  }

  // Delete an owner
  deleteOwner(ownerId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${ownerId}`);
  }
}