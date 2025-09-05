import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  NbCardModule,
  NbButtonModule,
  NbInputModule,
  NbSelectModule,
  NbIconModule,
  NbLayoutModule,
  NbAlertModule,
  NbFormFieldModule,
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';
import { CreateTaskRequest, UpdateTaskRequest } from '../../models';
import { TaskService, UserService, FormService } from '../../services';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbSelectModule,
    NbIconModule,
    NbLayoutModule,
    NbAlertModule,
    NbFormFieldModule,
    NbEvaIconsModule,
  ],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.scss',
})
export class TaskFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly userService = inject(UserService);
  private readonly formService = inject(FormService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  public errorMessage = '';
  public isEditMode = false;
  public isLoading = false;
  public taskForm!: FormGroup;
  public taskId: string | null = null;
  public users = this.userService.getAllUsers();

  constructor() {}

  public ngOnInit(): void {
    this.initializeForm();
    this.checkEditMode();
  }

  private initializeForm(): void {
    this.taskForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      assignedUserId: [''],
    });
  }

  public get formTitle(): string {
    return this.formService.getFormTitle(this.isEditMode, 'Task');
  }

  public get getFieldError() {
    return (fieldName: string): string =>
      this.formService.getFieldError(this.taskForm, fieldName);
  }

  public get submitButtonText(): string {
    return this.formService.getSubmitButtonText(this.isEditMode, 'Task');
  }

  public onCancel(): void {
    this.router.navigate(['/tasks']);
  }

  public onSubmit(): void {
    if (this.taskForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const formData = this.taskForm.value;

      if (this.isEditMode && this.taskId) {
        const updateRequest: UpdateTaskRequest = {
          name: formData.name,
          description: formData.description,
          assignedUserId: formData.assignedUserId || undefined,
        };

        const updatedTask = this.taskService.updateTask(
          this.taskId,
          updateRequest
        );
        if (updatedTask) {
          this.router.navigate(['/tasks']);
        } else {
          this.errorMessage = 'Failed to update task';
        }
      } else {
        const createRequest: CreateTaskRequest = {
          name: formData.name,
          description: formData.description,
          assignedUserId: formData.assignedUserId || undefined,
        };

        this.taskService.createTask(createRequest);
        this.router.navigate(['/tasks']);
      }

      this.isLoading = false;
    } else {
      this.markFormGroupTouched();
    }
  }

  private checkEditMode(): void {
    this.taskId = this.route.snapshot.paramMap.get('id');
    if (this.taskId) {
      this.isEditMode = true;
      this.loadTask();
    }
  }

  private loadTask(): void {
    if (this.taskId) {
      const task = this.taskService.getTaskById(this.taskId);
      if (task) {
        this.taskForm.patchValue({
          name: task.name,
          description: task.description,
          assignedUserId: task.assignedUserId || '',
        });
      }
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.taskForm.controls).forEach((key) => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }
}
