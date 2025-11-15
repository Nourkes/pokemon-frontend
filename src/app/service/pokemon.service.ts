import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  private apiUrl = 'https://localhost:7122/api/Pokemon';
  constructor(private http: HttpClient) {}

  getAllPokemons(): Observable<any> {
    return this.http.get(this.apiUrl).pipe(
      catchError((err) => {
        console.error('Error fetching pokemons:', err);
        return throwError(() => new Error('Failed to fetch pokemons'));
      })
    );
  }

  getPokemon(pokeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${pokeId}`).pipe(
      catchError((err) => {
        console.error('Error fetching pokemon:', err);
        return throwError(() => new Error('Failed to fetch pokemon'));
      })
    );
  }

  getPokemonRating(pokeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${pokeId}/rating`).pipe(
      catchError((err) => {
        console.error('Error fetching pokemon rating:', err);
        return throwError(() => new Error('Failed to fetch pokemon rating'));
      })
    );
  }
  createPokemon(ownerId: number, catId: number, pokemonCreate: any): Observable<string> {
    const params = new HttpParams()
        .set('ownerId', ownerId.toString())
        .set('catId', catId.toString());
    return this.http.post(this.apiUrl, pokemonCreate, { params, responseType: 'text' }).pipe(
        catchError((err) => {
            console.error('Error creating pokemon:', err);
            return throwError(() => err);
        })
    );
}

updatePokemon(pokeId: number, ownerId: number, catId: number, pokemonUpdate: any): Observable<string> {
  const params = new HttpParams()
    .set('ownerId', ownerId.toString())
    .set('catId', catId.toString());
  return this.http.put(`${this.apiUrl}/${pokeId}`, pokemonUpdate, { params, responseType: 'text' }).pipe(
    catchError((err) => {
      console.error('Error updating pokemon:', err);
      return throwError(() => err);
    })
  );
}

  deletePokemon(pokeId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${pokeId}`, { responseType: 'text' }).pipe(
      catchError((err) => {
        console.error('Error deleting pokemon:', err);
        return throwError(() => err);
      })
    );
  }
}