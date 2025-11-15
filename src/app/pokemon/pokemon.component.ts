import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { PokemonService } from '../service/pokemon.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OwnerService } from '../service/owner.service';
import { CategoryService } from '../service/category.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [HttpClientModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './pokemon.component.html',
  styleUrl: './pokemon.component.css'
})
export class PokemonComponent implements OnInit {
  editingName: string = '';
  editingBirthDate: string = '';
  editingCategoryId: number | null = null;
  editingOwnerId: number | null = null;

  pokemons: any[] = [];
  categories: any[] = [];
  owners: any[] = [];
  newPokemon: any = {
    name: '',
    birthDate: '',
    ownerId: null,
    categoryId: null
  };
  selectedPokemon: any = null;
  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private pokemonService: PokemonService,
    private categoryService: CategoryService,
    private ownerService: OwnerService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPokemons();
    this.loadCategories();
    this.loadOwners();
  }

  loadPokemons(): void {
    this.pokemonService.getAllPokemons().subscribe({
      next: (data) => {
        console.log('Pokémon list fetched:', data);
        this.pokemons = data;
        this.successMessage = 'Pokémon list fetched successfully!';
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges(); // Trigger change detection
      },
      error: (err) => {
        this.errorMessage = 'Failed to load Pokémon list.';
        console.error('Error loading pokemons:', err);
        this.cdr.detectChanges(); // Trigger change detection
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories = data;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load categories.';
        console.error('Error loading categories:', err);
      }
    });
  }

  loadOwners(): void {
    this.ownerService.getAllOwners().subscribe({
      next: (data) => {
        this.owners = data;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load owners.';
        console.error('Error loading owners:', err);
      }
    });
  }

  getCategoryNames(pokemon: any): string {
    if (pokemon.categories && pokemon.categories.length > 0) {
      return pokemon.categories
        .map((category: any) => category.name || 'Unknown')
        .join(', ');
    }
    return 'No Category';
  }

  getOwnerNames(pokemon: any): string {
    if (pokemon.owners && pokemon.owners.length > 0) {
      return pokemon.owners
        .map((owner: any) => `${owner.firstName} ${owner.lastName}` || 'Unknown')
        .join(', ');
    }
    return 'No Owner';
  }

  getCategoryClass(pokemon: any): string {
    let primaryCategoryName = 'default';
    if (pokemon.categories && pokemon.categories.length > 0) {
      primaryCategoryName = pokemon.categories[0].name?.toLowerCase() || 'default';
    }

    switch (primaryCategoryName) {
      case 'fire':
        return 'fire-card';
      case 'water':
        return 'water-card';
      case 'grass':
        return 'grass-card';
      case 'electric':
        return 'electric-card';
      default:
        return 'default-card';
    }
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  selectPokemon(pokeId: number): void {
    this.pokemonService.getPokemon(pokeId).subscribe({
      next: (pokemon) => {
        console.log('Fetched Pokémon:', JSON.stringify(pokemon, null, 2));
        
        this.selectedPokemon = {
          id: pokemon.id
        };

        this.editingName = pokemon.name;
        this.editingBirthDate = new Date(pokemon.birthDate).toISOString().split('T')[0];
        
        // Flexible approach to handle different API response structures
        if (pokemon.categories && pokemon.categories.length > 0) {
          const category = pokemon.categories[0];
          // Try different possible property names
          this.editingCategoryId = category.id || category.categoryId || null;
        } else {
          this.editingCategoryId = pokemon.categoryId || null;
        }
        
        if (pokemon.owners && pokemon.owners.length > 0) {
          const owner = pokemon.owners[0];
          // Try different possible property names
          this.editingOwnerId = owner.id || owner.ownerId || null;
        } else {
          this.editingOwnerId = pokemon.ownerId || null;
        }
        
        console.log('Set category ID:', this.editingCategoryId);
        console.log('Set owner ID:', this.editingOwnerId);

        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load Pokémon details.';
        console.error('Error loading pokemon:', err);
        Swal.fire('Error!', 'Failed to load Pokémon details.', 'error');
      }
    });
  }

  createPokemon(): void {
    if (!this.editingName || !this.editingBirthDate || !this.editingOwnerId || !this.editingCategoryId) {
      this.errorMessage = 'Please fill all fields to create a Pokémon.';
      return;
    }
  
    this.isLoading = true;
  
    const pokemonData = {
      name: this.editingName,
      birthDate: new Date(this.editingBirthDate).toISOString()
    };
  
    this.pokemonService.createPokemon(this.editingOwnerId, this.editingCategoryId, pokemonData).subscribe({
      next: () => {
        this.successMessage = 'Pokémon created successfully!';
        this.loadPokemons();
        this.closeModal();
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to create Pokémon.';
        this.isLoading = false;
        console.error('Error creating pokemon:', err);
      }
    });
  }
  
  updatePokemon(): void {
    console.log('Form values:', {
      name: this.editingName,
      birthDate: this.editingBirthDate,
      ownerId: this.editingOwnerId,
      categoryId: this.editingCategoryId
    });
  
    if (!this.editingName || !this.editingBirthDate || !this.editingOwnerId || !this.editingCategoryId) {
      this.errorMessage = 'Please fill all fields to update the Pokémon.';
      Swal.fire('Error!', 'Please fill all fields.', 'error');
      this.cdr.detectChanges();
      return;
    }
  
    this.isLoading = true;
  
    const pokemonData = {
      id: this.selectedPokemon.id,
      name: this.editingName,
      birthDate: new Date(this.editingBirthDate).toISOString(),
      categories: [], 
      owners: []      
    };
    
    this.pokemonService.updatePokemon(
      this.selectedPokemon.id,
      this.editingOwnerId,
      this.editingCategoryId,
      pokemonData
    ).subscribe({
      next: () => {
        this.successMessage = 'Pokémon updated successfully!';
        this.selectedPokemon = null;
        this.closeModal();
        this.isLoading = false;
    
        // Give a small delay to let the backend save before reload
        setTimeout(() => {
          this.loadPokemons();
          this.cdr.detectChanges();
        }, 300);
    
        Swal.fire('Updated!', 'Pokémon has been updated.', 'success');
      },
    
      error: (err) => {
        console.error('Update error:', err);
        this.errorMessage = 'Failed to update Pokémon: ' + (err.error || err.message || 'Unknown error');
        this.isLoading = false;
        this.cdr.detectChanges();
        Swal.fire('Error!', 'Failed to update Pokémon.', 'error');
      }
    });
  }
  
  closeModal(): void {
    this.isModalOpen = false;
    this.selectedPokemon = null; // Ensure selectedPokemon is reset
    this.resetForm();
  }

  deletePokemon(pokeId: number): void {
    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to recover this Pokémon!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, keep it'
    }).then((result) => {
      if (result.isConfirmed) {
        this.pokemonService.deletePokemon(pokeId).subscribe({
          next: () => {
            this.loadPokemons(); // Refresh the list
            this.successMessage = 'Pokémon deleted successfully!';
            this.cdr.detectChanges();
            setTimeout(() => this.clearMessages(), 3000);
          },
          error: (err) => {
            console.error('Delete error:', err);
            this.errorMessage = 'Failed to delete Pokémon: ' + (err.message || 'Unknown error');
            this.cdr.detectChanges();
          }
        });
      }
    });
  }
  
  resetForm(): void {
    this.newPokemon = {
      name: '',
      birthDate: '',
      ownerId: null,
      categoryId: null
    };
  
    this.editingName = '';
    this.editingBirthDate = '';
    this.editingCategoryId = null;
    this.editingOwnerId = null;
  }
  
  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  getCategoryImage(pokemon: any): string {
    if (pokemon.categories && pokemon.categories.length > 0) {
        const categoryName = pokemon.categories[0].name.toLowerCase();
        switch (categoryName) {
            case 'fire':
                return 'assets/images/fire.png';
            case 'water':
                return 'assets/images/water.png';
            case 'grass':
                return 'assets/images/grass.png';
            case 'electric':
                return 'assets/images/electric.png';
            case 'ice':
                return 'assets/images/ice.png';
            case 'psychic':
                return 'assets/images/psychic.png';
            default:
                return 'assets/images/default.png';
        }
    }
    return 'assets/images/default.png';
  }
}