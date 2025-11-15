import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CountryService } from '../service/country.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-country',
  standalone: true,
  imports: [HttpClientModule,CommonModule,FormsModule],
  templateUrl: './country.component.html',
  styleUrl: './country.component.css'
})
export class CountryComponent implements OnInit{
  countries: any[] = [];
  editingName: string = '';

  newCountry: any = {
    name: ''
  };
  selectedCountry: any = null;
  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private countryService: CountryService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCountries();
  }

  loadCountries(): void {
    this.countryService.getAllCountries().subscribe({
      next: (countries) => {
        this.countries = countries;
        //this.successMessage = 'Countries loaded successfully!';
        this.errorMessage = '';
        console.log('***countries***', countries);
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to load countries.';
        console.error('Error loading countries:', err);
        this.cdr.detectChanges();
      }
    });
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedCountry = null;
    this.resetForm();
  }

  resetForm(): void {
    this.newCountry = {
      name: ''
    };
    this.editingName = '';
  }
  

  createCountry(): void {
    if (!this.editingName) {
      this.errorMessage = 'Please enter a country name.';
      return;
    }
  
    this.isLoading = true;
  
    const countryData = {
      name: this.editingName
    };
  
    this.countryService.createCountry(countryData).subscribe({
      next: (response) => {
        //this.successMessage = 'Country created successfully!';
        this.countries.push(response);
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to create country: ' + (err.error?.message || err.message);
        this.isLoading = false;
        console.error('Error creating country:', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  selectCountry(countryId: number): void {
    this.countryService.getCountry(countryId).subscribe({
      next: (country) => {
        this.selectedCountry = { id: country.id, name: country.name };
        this.editingName = country.name; // 👈 remplit le champ d’édition
        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load country details.';
        console.error('Error loading country:', err);
      }
    });
  }
  
  updateCountry(): void {
    if (!this.editingName) {
      this.errorMessage = 'Please enter a country name.';
      return;
    }
  
    this.isLoading = true;
  
    const countryData = {
      id: this.selectedCountry.id,
      name: this.editingName // ✅ utiliser la nouvelle valeur
    };
  
    console.log('📦 Sending PUT request with data:', countryData);
  
    this.countryService.updateCountry(this.selectedCountry.id, countryData).subscribe({
      next: () => {
       // this.successMessage = 'Country updated successfully!';
        this.loadCountries();
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to update country: ' + (err.error?.message || err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
  

  
  deleteCountry(countryId: number): void {
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this country!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, keep it'
      }).then((result) => {
        if (result.isConfirmed) {
          this.countryService.deleteCountry(countryId).subscribe({
            next: () => {
              //this.successMessage = 'Country deleted successfully!';
              this.countries = this.countries.filter(c => c.id !== countryId); // Remove from table immediately
              this.cdr.detectChanges();
              setTimeout(() => this.clearMessages(), 3000);
            },
            error: (err) => {
              //this.errorMessage = 'Failed to delete country.';
              console.error('Error deleting country:', err);
              this.cdr.detectChanges();
            }
          });
        }
      });
    });
  }

  clearMessages(): void {
   // this.successMessage = '';
   // this.errorMessage = '';
  }
}