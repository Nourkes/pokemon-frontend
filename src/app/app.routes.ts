import { Routes } from '@angular/router';
import { PokemonComponent } from './pokemon/pokemon.component';
import { ReviewComponent } from './review/review.component';
import { ReviewerComponent } from './reviewer/reviewer.component';
import { OwnerComponent } from './owner/owner.component';
import { CategoryComponent } from './category/category.component';
import { CountryComponent } from './country/country.component';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'pokemon', component: PokemonComponent },
  { path: 'review', component: ReviewComponent },
  { path: 'reviewer', component: ReviewerComponent },
  { path: 'owner', component: OwnerComponent },
  { path: 'category', component: CategoryComponent },
  { path: 'country', component: CountryComponent }


];
