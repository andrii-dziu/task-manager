import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { 
  NbCardModule, 
  NbButtonModule, 
  NbInputModule, 
  NbIconModule, 
  NbBadgeModule,
  NbLayoutModule,
  NbFormFieldModule
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';
import { User, Task } from '../../models';
import { UserService, TaskService } from '../../services';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbIconModule,
    NbBadgeModule,
    NbLayoutModule,
    NbFormFieldModule,
    NbEvaIconsModule
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})
export class UserListComponent {
  private readonly userService = inject(UserService);
  private readonly taskService = inject(TaskService);
  
  public searchTerm = signal<string>('');
  public tasks = this.taskService.getAllTasks();
  public users = this.userService.getAllUsers();
  
  public filteredUsers = computed(() => {
    let filtered = [...this.users()];

    if (this.searchTerm().trim()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(user => 
        user.name.toLowerCase().includes(term)
      );
    }

    return filtered;
  });

  public deleteUser(userId: string): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(userId);
    }
  }

  // Use service methods for user-related data
  public getDoneTaskCount(userId: string): number {
    return this.taskService.getDoneTaskCount(userId);
  }

  public getInProgressTaskCount(userId: string): number {
    return this.taskService.getInProgressTaskCount(userId);
  }

  public getTaskCount(userId: string): number {
    return this.taskService.getTaskCount(userId);
  }

  public getTaskStatus(state: string): string {
    return this.taskService.getStateStatus(state as any);
  }

  public getUserTasks(userId: string): Task[] {
    return this.taskService.getUserTasks(userId);
  }

}