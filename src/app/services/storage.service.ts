import { Injectable } from '@angular/core';
import { Task, User } from '../models';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly TASKS_KEY = 'task-manager-tasks';
  private readonly USERS_KEY = 'task-manager-users';

  public clearAll(): void {
    localStorage.removeItem(this.TASKS_KEY);
    localStorage.removeItem(this.USERS_KEY);
  }

  public getTasks(): Task[] {
    const tasks = this.getItem<Task[]>(this.TASKS_KEY);
    if (tasks) {
      return tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        modifiedAt: new Date(task.modifiedAt)
      }));
    }
    return [];
  }

  public getUsers(): User[] {
    return this.getItem<User[]>(this.USERS_KEY) || [];
  }

  public saveTasks(tasks: Task[]): void {
    this.setItem(this.TASKS_KEY, tasks);
  }

  public saveUsers(users: User[]): void {
    this.setItem(this.USERS_KEY, users);
  }

  private getItem<T>(key: string): T | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }
}
