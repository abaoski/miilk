import { CommonModule } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { FluidModule } from 'primeng/fluid';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CapitalizePipe } from '../../../../pipe/capitalize.pipe';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { EntryPageComponent } from '../../../../layout/base/entry-page.component';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { UserFormsAndModuleApi } from '../../../../api/admin-user-account/user-forms-and-module.service';
import { v4 as uuidv4 } from 'uuid';
import { ManageUserAccountApi } from '../../../../api/admin-user-account/manage-user-account.service';
import { UserRolesApi } from '../../../../api/admin-user-account/user-roles.service';
import { UserRoles } from '../../../../interface/user/user-role';

@Component({
    selector: 'app-manage-user-account-new',
    imports: [CommonModule, ReactiveFormsModule, CardModule, InputTextModule, FluidModule, ButtonModule, SelectModule, FormsModule, TextareaModule, CapitalizePipe, TooltipModule, ToastModule, ConfirmDialogModule],
    templateUrl: './manage-user-account-new.component.html',
    styleUrl: './manage-user-account-new.component.scss',
    providers: [MessageService, DialogService, ConfirmationService]
})
export class ManageUserAccountNewComponent extends EntryPageComponent implements OnInit {
    roleModel: { label: string; value: any }[] = [];
    mode = 'new';

    form!: FormGroup;
    // password!: FormGroup;

    mySub!: Subscription;

    typeOptions = [
        { label: 'Administrator', value: '3' },
        { label: 'User', value: '2' },
        { label: 'Guest', value: '1' }
    ];

    filteredTypes: any[] = [];

    constructor(
        private manageUserAccountConnection: ManageUserAccountApi,
        private userRolesApi: UserRolesApi,
        router: Router,
        activeRoute: ActivatedRoute,
        messageService: MessageService,
        dialogService: DialogService,
        private confirmationService: ConfirmationService,
        fBuilder: FormBuilder,
        @Optional() public config?: DynamicDialogConfig,
        @Optional() private dialogRef?: DynamicDialogRef
    ) {
        super(router, activeRoute, messageService, dialogService);
        this.mySub = new Subscription();
        this.onCreateForm(fBuilder);
    }

    ngOnInit(): void {
        // this.form.get('password')?.disable();
        
        // Fetch roles from API
        this.userRolesApi.findAll().subscribe({
            next: (roles: any[]) => {
                this.roleModel = roles.map(role => ({
                    label: role.name,
                    value: role
                }));
                
                // Initialize form data after roles are loaded
                this.initFormData();
            },
            error: (err) => {
                console.error('Error fetching roles:', err);
                this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Failed to load user roles' });
            }
        });
    }

    initFormData() {
        if (this.config?.data) {
            this.mode = this.config.data.mode || 'edit';
            if (this.config.data.formData) {
                // Find matching role in loaded roles
                const selectedRole = this.roleModel.find(r => r.value.code === this.config?.data.formData.role || r.value.name === this.config?.data.formData.role)?.value;

                this.form.patchValue({
                    id: this.config.data.formData.id || '',
                    code: this.config.data.formData.code || '',
                    firstName: this.config.data.formData.firstName || '',
                    lastName: this.config.data.formData.lastName || '',
                    middleInitial: this.config.data.formData.middleInitial || '',
                    email: this.config.data.formData.email || this.config.data.formData.username || '',
                    phone: this.config.data.formData.phone || '',
                    // password: this.config.data.formData.password || '',
                    // description: this.config.data.formData.description || '',
                    type: this.typeOptions.find((t) => t.value === String(this.config?.data.formData.type))?.value || null,
                    level: this.config.data.formData.level || '',
                    userrole: selectedRole || null 
                });
            }
        } else {
            // Standalone mode - default to 'new'
            this.mode = 'new';
        }

        if (this.mode === 'new') {
            this.manageUserAccountConnection.getNextCode().subscribe({
                next: (res) => this.form.patchValue({ code: res.code }),
                error: (err) => console.error('Error fetching next code:', err)
            });
        }
    }

    onCreateForm(builder: FormBuilder) {
        this.form = builder.group({
            id: builder.control('', { nonNullable: true }),
            code: builder.control('', { nonNullable: true }),
            firstName: builder.control('', { nonNullable: true, validators: [Validators.required] }),
            lastName: builder.control('', { nonNullable: true, validators: [Validators.required] }),
            middleInitial: builder.control(''),
            email: builder.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
            phone: builder.control('', { validators: [Validators.pattern(/^\+?[0-9\s-]{10,20}$/)] }),
            // password: builder.control('', { nonNullable: true }),
            // description: builder.control('', { nonNullable: true }),
            type: builder.control('', { nonNullable: true, validators: [Validators.required] }),
            level: builder.control('', { nonNullable: true }),
            userrole: builder.control('', { nonNullable: true, validators: [Validators.required] })
        });

        /* this.password = builder.group({
            password: builder.control('', { nonNullable: true }),
            confirmPassword: builder.control('', { nonNullable: true })
        }); */
    }

    /* onSetPassword() {
        this.confirmationService.confirm({
            key: 'passwordKey',
            message: '',
            header: 'Confirm Password Change',
            reject: () => {
                this.messageBox.add({ severity: 'warn', summary: 'Cancelled', detail: 'Password change cancelled' });
            },
            acceptVisible: false,
            rejectVisible: false
        });
    }

    onSavePassword() {
        const data = this.password.getRawValue();
        if (!data.password || !data.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Please fill in both password fields.'
            });
            return;
        }

        if (data.password !== data.confirmPassword) {
            this.messageBox.add({
                severity: 'error',
                summary: 'Password Validation Failed',
                detail: 'Passwords do not match.'
            });
            return;
        }

        this.confirmationService.close();

        this.form.patchValue({
            password: data.password
        });

        this.password.reset();

        this.messageBox.add({
            severity: 'success',
            summary: 'Password Change Saved',
            detail: 'Your password has been successfully updated.'
        });
    } */

    override onReset(): void {
        this.confirmationService.confirm({
            message: 'Are you sure you want to reset?',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                if (this.mode === 'edit' && this.config?.data?.formData) {
                    // Reset to original values in edit mode
                    const selectedRole = this.roleModel.find(r => r.value.code === this.config?.data.formData.role || r.value.name === this.config?.data.formData.role)?.value;
                    
                    this.form.patchValue({
                        ...this.config.data.formData,
                        type: this.typeOptions.find((t) => t.value === String(this.config?.data.formData.type))?.value || null,
                        userrole: selectedRole || null
                    });
                } else {
                    // Clear form in new mode
                    this.form.reset();
                }
            },
            reject: () => {}
        });
    }

    override onSubmit(): void {
        if (this.form.invalid) {
            return;
        }

        const rawData = this.form.getRawValue();
        
        // Construct payload strictly matching CreateStaffDto
        const payload: any = {
            email: rawData.email,
            firstName: rawData.firstName,
            lastName: rawData.lastName,
            role: rawData.userrole?.code || rawData.userrole?.name, // Extract role code
        };

        // Add optional fields if present
        if (rawData.middleInitial) payload.middleInitial = rawData.middleInitial;
        if (rawData.code) payload.code = rawData.code;
        if (rawData.phone) payload.phone = rawData.phone;
        
        // Map 'type' from form (string) to 'level' (number) for backend
        // 1=Guest, 2=User, 3=Admin
        if (rawData.type) {
            payload.level = parseInt(rawData.type, 10);
        }

        if (this.mode === 'new') {
            // Note: id is not sent to backend as it's auto-generated or not required by DTO
            this.mySub = this.manageUserAccountConnection.create(payload).subscribe({
                next: (response: any) => {
                    if (response.temporaryPassword) {
                        this.messageBox.add({ 
                            severity: 'success', 
                            summary: 'Account Created', 
                            detail: `Temporary Password: ${response.temporaryPassword} (Please copy this)`,
                            life: 20000 
                        });
                    } else {
                        this.messageBox.add({ severity: 'success', summary: 'Success', detail: 'Record created successfully!' });
                    }
                    this.form.reset();
                    // Navigate somewhere after creation if not in dialog
                    if (this.dialogRef) {
                        this.dialogRef.close(response);
                    } else {
                        // Navigate back to the list page
                        this.router.navigate(['../'], { relativeTo: this.activeRoute });
                    }
                },
                error: (err) => {
                    this.messageBox.add({ severity: 'error', summary: 'Error', detail: 'Failed to create record.' });
                    console.error(err);
                }
            });
        } else {
            if (this.dialogRef) {
                // For edit mode, we might need to send back the full data or just the changes
                // But typically this component is used in a dialog that returns the data
                // For now, let's return the modified payload merged with ID if needed
                const responseData = { ...rawData, ...payload };
                this.dialogRef.close(responseData);
            }
        }
    }

    ngOnDestroy(): void {
        if (this.mySub) {
            this.mySub.unsubscribe();
        }
    }
}
