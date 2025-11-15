import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { OwnerService } from '../service/owner.service';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CountryService } from '../service/country.service';

@Component({
  selector: 'app-owner',
  standalone: true,
  imports: [HttpClientModule,CommonModule,FormsModule],
  templateUrl: './owner.component.html',
  styleUrl: './owner.component.css'
})
export class OwnerComponent implements OnInit {
  owners: any[] = [];
  countries: any[] = [];  
  newOwner: any = {
    firstName: '',
    lastName: '',
    gym: '',
    countryId: null,
    countryName: ''  
  };
  selectedOwner: any = null;
  editingFirstName: string = '';
  editingLastName: string = '';
  editingGym: string = '';
  editingCountryId: number | null = null;
  isModalOpen: boolean = false;
  isLoading: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';

  constructor(
    private ownerService: OwnerService,
    private cdr: ChangeDetectorRef, private countryService :CountryService
  ) {}

  ngOnInit(): void {
    this.loadCountries();
    this.loadOwners();
  }

  loadOwners(): void {
    this.ownerService.getAllOwners().subscribe({
      next: (owners) => {
        this.owners = owners.map((owner:any) => ({
          ...owner,
          country: this.countries.find(c => c.id === owner.countryId) || { name: 'N/A' }
        }));
        //this.successMessage = 'Owners loaded successfully!';
        this.errorMessage = '';
        console.log('Owners:', this.owners);
        setTimeout(() => this.clearMessages(), 3000);
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to load owners.';
        console.error('Error loading owners:', err);
        this.cdr.detectChanges();
      }
    });
  }

  loadCountries(): void {
    this.countryService.getAllCountries().subscribe({
      next: (countries) => {
        this.countries = countries;
        console.log('Countries:', countries);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load countries.';
        console.error('Error loading countries:', err);
        this.cdr.detectChanges();
      }
    });
  }

  isLastNameValid(lastName: string, ownerId?: number): boolean {
    if (!lastName) return false;
    const trimmedLastName = lastName.trim().toUpperCase();
    return !this.owners.some(
      owner =>
        owner.lastName.toUpperCase() === trimmedLastName &&
        (!ownerId || owner.id !== ownerId)
    );
  }

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedOwner = null;
    this.resetForm();
  }

  resetForm(): void {
    this.newOwner = {
      firstName: '',
      lastName: '',
      gym: '',
      countryId: null,
      countryName: ''  
    };
    this.editingFirstName = '';
    this.editingLastName = '';
    this.editingGym = '';
    this.editingCountryId = null;
  }

  createOwner(): void {
    if (!this.newOwner.firstName || !this.newOwner.lastName || !this.newOwner.gym || !this.newOwner.countryId) {
      this.errorMessage = 'Please fill all fields to create an owner.';
      return;
    }

    if (!this.isLastNameValid(this.newOwner.lastName)) {
      this.errorMessage = 'An owner with this last name already exists.';
      return;
    }

    this.isLoading = true;
    const selectedCountry = this.countries.find(country => country.id === this.newOwner.countryId);
    const countryName = selectedCountry ? selectedCountry.name : '';

    const ownerData = {
      firstName: this.newOwner.firstName,
      lastName: this.newOwner.lastName,
      gym: this.newOwner.gym,
      countryId: this.newOwner.countryId,
      countryName: countryName
    };

    this.ownerService.createOwner(this.newOwner.countryId, ownerData).subscribe({
      next: (response) => {
        //this.successMessage = 'Owner created successfully!';
        this.owners.push(response);
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        if (err.status === 422) {
          //this.errorMessage = err.error?.errors?.['']?.[0] || 'Owner with this last name already exists.';
        } else {
          //this.errorMessage = 'Failed to create owner: ' + (err.error?.message || err.message);
        }
        console.error('Error creating owner:', err);
        this.cdr.detectChanges();
      }
    });
  }

  selectOwner(ownerId: number): void {
    this.ownerService.getOwner(ownerId).subscribe({
      next: (owner) => {
        this.selectedOwner = {
          id: owner.id
        };
        this.editingFirstName = owner.firstName;
        this.editingLastName = owner.lastName;
        this.editingGym = owner.gym;
        this.editingCountryId = owner.countryId || null;
        this.openModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load owner details.';
        console.error('Error loading owner:', err);
      }
    });
  }

  updateOwner(): void {
    if (!this.editingFirstName || !this.editingLastName || !this.editingGym || !this.editingCountryId) {
      this.errorMessage = 'Please fill all fields to update the owner.';
      return;
    }

    if (!this.isLastNameValid(this.editingLastName, this.selectedOwner.id)) {
      this.errorMessage = 'An owner with this last name already exists.';
      return;
    }

    this.isLoading = true;
    const selectedCountry = this.countries.find(country => country.id === this.editingCountryId);
    const countryName = selectedCountry ? selectedCountry.name : '';

    const ownerData = {
      id: this.selectedOwner.id,
      firstName: this.editingFirstName,
      lastName: this.editingLastName,
      gym: this.editingGym,
      countryId: this.editingCountryId,
      countryName: countryName
    };

    this.ownerService.updateOwner(this.selectedOwner.id, ownerData).subscribe({
      next: () => {
        //this.successMessage = 'Owner updated successfully!';
        this.loadOwners();
        this.closeModal();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        //this.errorMessage = 'Failed to update owner.';
        this.isLoading = false;
        console.error('Error updating owner:', err);
        this.cdr.detectChanges();
      }
    });
  }

  deleteOwner(ownerId: number): void {
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        title: 'Are you sure?',
        text: 'You will not be able to recover this owner!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, keep it'
      }).then((result) => {
        if (result.isConfirmed) {
          this.ownerService.deleteOwner(ownerId).subscribe({
            next: () => {
             // this.successMessage = 'Owner deleted successfully!';
              this.owners = this.owners.filter(o => o.id !== ownerId);
              this.cdr.detectChanges();
              setTimeout(() => this.clearMessages(), 3000);
            },
            error: (err) => {
              //this.errorMessage = 'Failed to delete owner.';
              console.error('Error deleting owner:', err);
              this.cdr.detectChanges();
            }
          });
        }
      });
    });
  }

  clearMessages(): void {
    //this.successMessage = '';
    //this.errorMessage = '';
  }
}