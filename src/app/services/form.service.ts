import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class FormService {
  public getFieldError(form: FormGroup, fieldName: string): string {
    const field = form.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${fieldName} is required`;
      }
      if (field.errors['minlength']) {
        return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      }
    }
    return '';
  }

  public getFormTitle(isEditMode: boolean, entityType: string): string {
    return isEditMode ? `Edit ${entityType}` : `Create New ${entityType}`;
  }

  public getSubmitButtonText(isEditMode: boolean, entityType: string): string {
    return isEditMode ? `Update ${entityType}` : `Create ${entityType}`;
  }
}
