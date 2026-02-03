import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { RippleModule } from 'primeng/ripple';
import { LoginApiService } from '../../../api/login/login.api.service';
import { ProgressBarModule } from 'primeng/progressbar';
import { CommonModule } from '@angular/common';
import { AppFloatingConfigurator } from '../../../layout/component/app.floatingconfigurator';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { LocationService } from '../../service/location.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ButtonModule, InputTextModule, PasswordModule, DropdownModule, FormsModule, RouterModule, RippleModule, AppFloatingConfigurator, ReactiveFormsModule, ProgressBarModule, CommonModule, ToastModule],
    providers: [MessageService, LocationService],
    templateUrl: './register.html'
})
export class Register {
    form: FormGroup;
    loading: boolean = false;
    step: number = 1;
    sexOptions = [
        { label: 'Male', value: 'Male' },
        { label: 'Female', value: 'Female' }
    ];

    countryOptions = [{ label: 'Philippines', value: 'Philippines' }];
    regionOptions: { label: string; value: string }[] = [];
    provinceOptions: { label: string; value: string }[] = [];
    cityOptions: { label: string; value: string }[] = [];
    barangayOptions: { label: string; value: string }[] = [];

    constructor(
        private fb: FormBuilder,
        private loginApiService: LoginApiService,
        private router: Router,
        private messageService: MessageService,
        private locationService: LocationService
    ) {
        this.form = this.fb.group({
            // Step 1: Account Creation
            username: ['', [Validators.required, Validators.minLength(3)]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],

            // Step 2: Basic Details (frontend-only for now)
            firstName: [''],
            lastName: [''],
            middleInitial: [''],
            phoneNumber: [
                '',
                [
                    Validators.required,
                    Validators.pattern(/^09\d{9}$/)
                ]
            ],
            age: [''],
            sex: [''],
            dateOfBirth: [''],
            completeAddress: [''],
            country: ['Philippines'],
            region: [''],
            province: [''],
            city: [''],
            barangay: [''],
            postalCode: [''],
            acceptTerms: [false, [Validators.requiredTrue]]
        });

        // Load Regions
        this.locationService.getRegions().then((regions) => {
            this.regionOptions = regions.map((r: string) => ({
                label: r,
                value: r
            }));
        });
    }

    onRegister() {
        // Step-based handling: first validate current step, then move/submit
        if (this.step === 1) {
            const controlsToCheck = ['username', 'email', 'password'];
            let invalid = false;

            controlsToCheck.forEach((name) => {
                const ctrl = this.form.get(name);
                if (ctrl) {
                    ctrl.markAsTouched();
                    ctrl.updateValueAndValidity();
                    if (ctrl.invalid) {
                        invalid = true;
                    }
                }
            });

            if (invalid) {
                this.messageService.add({
                    severity: 'error',
                    summary: 'Invalid Details',
                    detail: 'Please complete your account details before continuing.'
                });
                return;
            }

            // Move to Basic Details step
            this.step = 2;
            return;
        }

        // Step 2 submit
        const secondStepControls = ['phoneNumber', 'acceptTerms'];
        let secondInvalid = false;

        secondStepControls.forEach((name) => {
            const ctrl = this.form.get(name);
            if (ctrl) {
                ctrl.markAsTouched();
                ctrl.updateValueAndValidity();
                if (ctrl.invalid) {
                    secondInvalid = true;
                }
            }
        });

        if (secondInvalid) {
            this.messageService.add({
                severity: 'error',
                summary: 'Invalid Details',
                detail: 'Please fix the highlighted fields (e.g. Invalid Phone).'
            });
            return;
        }

        this.loading = true;

        // Only send fields that backend expects
        const payload = {
            username: this.form.value.username,
            email: this.form.value.email,
            password: this.form.value.password,
            phoneNumber: this.form.value.phoneNumber,
            firstName: this.form.value.firstName,
            lastName: this.form.value.lastName,
            middleInitial: this.form.value.middleInitial,
            age: this.form.value.age,
            sex: this.form.value.sex,
            dateOfBirth: this.form.value.dateOfBirth,
            completeAddress: this.form.value.completeAddress,
            country: this.form.value.country,
            region: this.form.value.region,
            province: this.form.value.province,
            city: this.form.value.city,
            barangay: this.form.value.barangay,
            postalCode: this.form.value.postalCode,
            acceptTerms: this.form.value.acceptTerms
        };

        this.loginApiService.onRegister(payload).then(
            (res: any) => {
                this.loading = false;
                this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Registration successful! Please verify your account.' });

                // Store identifier for verification
                localStorage.setItem('verification_identifier', this.form.value.email);

                setTimeout(() => {
                    this.router.navigate(['/auth/verify']);
                }, 2000);
            },
            (err) => {
                this.loading = false;
                // Normalize backend business errors into a friendly message
                const backendMessage = (err && (err.error?.message || err.message || err)) || 'Registration failed';

                let detail = backendMessage;

                if (typeof backendMessage === 'string') {
                    const lowerMsg = backendMessage.toLowerCase();
                    
                    if (lowerMsg.includes('phone')) {
                        if (lowerMsg.includes('already')) {
                            detail = 'This phone number is already registered.';
                        } else {
                            detail = 'Invalid Phone. Please enter a valid contact number (e.g. 09123456789).';
                        }
                        const phoneCtrl = this.form.get('phoneNumber');
                        if (phoneCtrl) {
                            phoneCtrl.setErrors({ ...(phoneCtrl.errors || {}), backendError: true });
                            phoneCtrl.markAsTouched();
                        }
                    } else if (lowerMsg.includes('email')) {
                        detail = 'This email address is already in use.';
                        const emailControl = this.form.get('email');
                        if (emailControl) {
                            emailControl.setErrors({ ...(emailControl.errors || {}), backendError: true });
                            emailControl.markAsTouched();
                        }
                    } else if (lowerMsg.includes('username')) {
                        detail = 'Username is already taken. Please choose another one.';
                        const userCtrl = this.form.get('username');
                        if (userCtrl) {
                            userCtrl.setErrors({ ...(userCtrl.errors || {}), backendError: true });
                            userCtrl.markAsTouched();
                        }
                    }
                }

                this.messageService.add({ severity: 'error', summary: 'Registration Failed', detail });
            }
        );
    }

    onRegionChange(event: any) {
        const region = event?.value;
        this.locationService.getProvinces(region).then((provinces) => {
            this.provinceOptions = provinces.map((p: string) => ({ label: p, value: p }));
            this.cityOptions = [];
            this.barangayOptions = [];
            this.form.patchValue({ province: '', city: '', barangay: '' });
        });
    }

    onProvinceChange(event: any) {
        const province = event?.value;
        const region = this.form.get('region')?.value;
        this.locationService.getCities(region, province).then((cities) => {
            this.cityOptions = cities.map((c: string) => ({ label: c, value: c }));
            this.barangayOptions = [];
            this.form.patchValue({ city: '', barangay: '' });
        });
    }

    onCityChange(event: any) {
        const city = event?.value;
        const region = this.form.get('region')?.value;
        const province = this.form.get('province')?.value;
        this.locationService.getBarangays(region, province, city).then((barangays) => {
            this.barangayOptions = barangays.map((b: string) => ({ label: b, value: b }));
            this.form.patchValue({ barangay: '' });
        });
    }
}

