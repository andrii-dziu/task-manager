import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { 
  NbCardModule, 
  NbButtonModule, 
  NbInputModule, 
  NbSelectModule, 
  NbIconModule, 
  NbBadgeModule,
  NbSpinnerModule,
  NbAlertModule,
  NbLayoutModule,
  NbFormFieldModule
} from '@nebular/theme';
import { NbEvaIconsModule } from '@nebular/eva-icons';
import { Task, TaskState, User } from '../../models';
import { TaskService, UserService } from '../../services';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbSelectModule,
    NbIconModule,
    NbBadgeModule,
    NbSpinnerModule,
    NbAlertModule,
    NbLayoutModule,
    NbFormFieldModule,
    NbEvaIconsModule
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss'
})
export class TaskListComponent {
  private readonly taskService = inject(TaskService);
  private readonly userService = inject(UserService);
  
  public filterState = signal<TaskState | 'all'>('all');
  public searchTerm = signal<string>('');
  public tasks = this.taskService.getAllTasks();
  public users = this.userService.getAllUsers();
  
  public filteredTasks = computed(() => {
    let filtered = [...this.tasks()];

    if (this.filterState() !== 'all') {
      filtered = filtered.filter(task => task.state === this.filterState());
    }

    if (this.searchTerm().trim()) {
      const term = this.searchTerm().toLowerCase();
      filtered = filtered.filter(task => 
        task.name.toLowerCase().includes(term) ||
        task.description.toLowerCase().includes(term)
      );
    }

    return filtered;
  });

  public get formatDate() {
    return (date: Date): string => this.taskService.formatDate(date);
  }

  public get getUserName() {
    return (userId: string): string => this.userService.getUserName(userId);
  }

  public assignTaskToUser(taskId: string, userId: string): void {
    const actualUserId = userId === '' ? undefined : userId;
    const validation = this.taskService.canAssignTaskToUser(taskId, actualUserId || '');
    if (validation.canAssign) {
      this.taskService.updateTask(taskId, { assignedUserId: actualUserId });
    } else {
      alert(validation.reason);
    }
  }

  public deleteTask(taskId: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(taskId);
    }
  }

  public unassignTask(taskId: string): void {
    this.taskService.updateTask(taskId, { 
      assignedUserId: undefined,
      state: 'in queue'
    });
  }

  public updateTaskState(taskId: string, newState: string): void {
    const validation = this.taskService.canChangeTaskState(taskId, newState as TaskState);
    if (validation.canChange) {
      this.taskService.updateTask(taskId, { state: newState as TaskState });
    } else {
      alert(validation.reason);
    }
  }

  public get inQueueCount(): number {
    return this.taskService.inQueueCount();
  }

  public get inProgressCount(): number {
    return this.taskService.inProgressCount();
  }

  public get doneCount(): number {
    return this.taskService.doneCount();
  }
}