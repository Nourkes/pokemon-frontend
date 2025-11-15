import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { OwnerComponent } from '../owner/owner.component';
import { CountryComponent } from '../country/country.component';
import { CategoryComponent } from '../category/category.component';
import { ReviewerComponent } from '../reviewer/reviewer.component';
import { ReviewComponent } from '../review/review.component';
import { PokemonComponent } from '../pokemon/pokemon.component';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule,CommonModule,RouterOutlet,RouterModule,CommonModule,HomeComponent,HttpClientModule,PokemonComponent,ReviewComponent,ReviewerComponent,CategoryComponent,CountryComponent,OwnerComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

}
