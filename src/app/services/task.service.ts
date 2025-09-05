import { Injectable, signal, computed, OnInit } from '@angular/core';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskState } from '../models';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService implements OnInit {
  private readonly tasksSignal = signal<Task[]>([]);
  public readonly tasks = this.tasksSignal.asReadonly();

  public readonly inQueueCount = computed(() => 
    this.tasksSignal().filter(t => t.state === 'in queue').length
  );

  public readonly inProgressCount = computed(() => 
    this.tasksSignal().filter(t => t.state === 'in progress').length
  );

  public readonly doneCount = computed(() => 
    this.tasksSignal().filter(t => t.state === 'done').length
  );

  constructor(private readonly storageService: StorageService) {}

  public ngOnInit(): void {
    this.loadTasks();
  }

  public canAssignTaskToUser(taskId: string, userId: string): { canAssign: boolean; reason?: string } {
    const tasks = this.tasksSignal();
    const task = tasks.find(t => t.id === taskId);
    
    if (!task) {
      return { canAssign: false, reason: 'Task not found' };
    }

    const userInProgressTask = tasks.find(t => 
      t.assignedUserId === userId && 
      t.state === 'in progress' && 
      t.id !== taskId
    );

    if (userInProgressTask) {
      return { canAssign: false, reason: 'User is already assigned to a task in progress' };
    }

    return { canAssign: true };
  }

  public canChangeTaskState(taskId: string, newState: TaskState): { canChange: boolean; reason?: string } {
    const task = this.getTaskById(taskId);
    
    if (!task) {
      return { canChange: false, reason: 'Task not found' };
    }

    if (!task.assignedUserId && newState !== 'in queue') {
      return { canChange: false, reason: 'Unassigned tasks can only be in queue' };
    }

    return { canChange: true };
  }

  public createTask(request: CreateTaskRequest): Task {
    const now = new Date();
    const newTask: Task = {
      id: this.generateId(),
      name: request.name,
      description: request.description,
      createdAt: now,
      modifiedAt: now,
      state: 'in queue',
      assignedUserId: request.assignedUserId
    };

    const tasks = [...this.tasksSignal(), newTask];
    this.saveTasks(tasks);
    return newTask;
  }

  public deleteTask(id: string): boolean {
    const tasks = this.tasksSignal().filter(task => task.id !== id);
    if (tasks.length === this.tasksSignal().length) {
      return false;
    }
    this.saveTasks(tasks);
    return true;
  }

  public getAllTasks() {
    return this.tasks;
  }

  public getTaskById(id: string): Task | undefined {
    return this.tasksSignal().find(task => task.id === id);
  }

  public updateTask(id: string, request: UpdateTaskRequest): Task | null {
    const tasks = this.tasksSignal();
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      return null;
    }

    const updatedTask: Task = {
      ...tasks[taskIndex],
      ...request,
      modifiedAt: new Date()
    };

    tasks[taskIndex] = updatedTask;
    this.saveTasks(tasks);
    return updatedTask;
  }

  // Utility methods for formatting and display
  public formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  public getStateClass(state: TaskState): string {
    switch (state) {
      case 'in queue': return 'state-queue';
      case 'in progress': return 'state-progress';
      case 'done': return 'state-done';
      default: return '';
    }
  }

  public getStateIcon(state: TaskState): string {
    switch (state) {
      case 'in queue': return '⏳';
      case 'in progress': return '🔄';
      case 'done': return '✅';
      default: return '';
    }
  }

  public getStateStatus(state: TaskState): string {
    switch (state) {
      case 'in queue': return 'warning';
      case 'in progress': return 'info';
      case 'done': return 'success';
      default: return 'basic';
    }
  }

  // User-related task methods
  public getUserTasks(userId: string): Task[] {
    return this.tasksSignal().filter(task => task.assignedUserId === userId);
  }

  public getTaskCount(userId: string): number {
    return this.getUserTasks(userId).length;
  }

  public getInProgressTaskCount(userId: string): number {
    return this.getUserTasks(userId).filter(task => task.state === 'in progress').length;
  }

  public getDoneTaskCount(userId: string): number {
    return this.getUserTasks(userId).filter(task => task.state === 'done').length;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private loadTasks(): void {
    const tasks = this.storageService.getTasks();
    this.tasksSignal.set(tasks);
  }

  private saveTasks(tasks: Task[]): void {
    this.storageService.saveTasks(tasks);
    this.tasksSignal.set(tasks);
  }
}
