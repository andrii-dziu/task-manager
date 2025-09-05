import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { 
  NbCardModule, 
  NbButtonModule, 
  NbInputModule, 
  NbIconModule,
  NbLayoutModule,
  NbAlertModule,
  NbFormFieldModule
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';
import { User, CreateUserRequest, UpdateUserRequest } from '../../models';
import { UserService, FormService } from '../../services';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    ReactiveFormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbIconModule,
    NbLayoutModule,
    NbAlertModule,
    NbFormFieldModule,
    NbEvaIconsModule
  ],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss'
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly formService = inject(FormService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  
  public errorMessage = '';
  public isEditMode = false;
  public isLoading = false;
  public userForm!: FormGroup;
  public userId: string | null = null;

  constructor() {}

  public ngOnInit(): void {
    this.initializeForm();
    this.checkEditMode();
  }

  private initializeForm(): void {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  public get getFieldError() {
    return (fieldName: string): string => this.formService.getFieldError(this.userForm, fieldName);
  }

  public get formTitle(): string {
    return this.formService.getFormTitle(this.isEditMode, 'User');
  }

  public get submitButtonText(): string {
    return this.formService.getSubmitButtonText(this.isEditMode, 'User');
  }

  public onCancel(): void {
    this.router.navigate(['/users']);
  }

  public onSubmit(): void {
    if (this.userForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const formData = this.userForm.value;
      
      if (this.isEditMode && this.userId) {
        const updateRequest: UpdateUserRequest = {
          name: formData.name
        };
        
        const updatedUser = this.userService.updateUser(this.userId, updateRequest);
        if (updatedUser) {
          this.router.navigate(['/users']);
        } else {
          this.errorMessage = 'Failed to update user';
        }
      } else {
        const createRequest: CreateUserRequest = {
          name: formData.name
        };
        
        this.userService.createUser(createRequest);
        this.router.navigate(['/users']);
      }
      
      this.isLoading = false;
    } else {
      this.markFormGroupTouched();
    }
  }

  private checkEditMode(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    if (this.userId) {
      this.isEditMode = true;
      this.loadUser();
    }
  }

  private loadUser(): void {
    if (this.userId) {
      const user = this.userService.getUserById(this.userId);
      if (user) {
        this.userForm.patchValue({
          name: user.name
        });
      }
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.userForm.controls).forEach(key => {
      const control = this.userForm.get(key);
      control?.markAsTouched();
    });
  }
}