import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CountryService {
  private apiUrl = 'https://localhost:7122/api/Country';

  constructor(private http: HttpClient) {}

  // Get all countries
  getAllCountries(): Observable<any> {
    return this.http.get(this.apiUrl);
  }

  // Get a country by ID
  getCountry(countryId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${countryId}`);
  }

  // Get country by owner
  getCountryByOwner(ownerId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/owners/${ownerId}`);
  }

  // Create a country
  createCountry(country: any): Observable<any> {
    return this.http.post(this.apiUrl, country);
  }

  // Update a country
  updateCountry(countryId: number, country: any): Observable<any> {
    console.log(`🚀 PUT to ${this.apiUrl}/${countryId} with body:`, country);
    return this.http.put(`${this.apiUrl}/${countryId}`, country);
  }
  

  // Delete a country
  deleteCountry(countryId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${countryId}`);
  }
}