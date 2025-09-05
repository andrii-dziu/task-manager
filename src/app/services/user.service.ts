import { Injectable, signal, OnInit } from '@angular/core';
import { User, CreateUserRequest, UpdateUserRequest } from '../models';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class UserService implements OnInit {
  private readonly usersSignal = signal<User[]>([]);
  public readonly users = this.usersSignal.asReadonly();

  constructor(private readonly storageService: StorageService) {}

  public ngOnInit(): void {
    this.loadUsers();
  }

  public createUser(request: CreateUserRequest): User {
    const newUser: User = {
      id: this.generateId(),
      name: request.name
    };

    const users = [...this.usersSignal(), newUser];
    this.saveUsers(users);
    return newUser;
  }

  public deleteUser(id: string): boolean {
    const users = this.usersSignal().filter(user => user.id !== id);
    if (users.length === this.usersSignal().length) {
      return false;
    }
    this.saveUsers(users);
    return true;
  }

  public getAllUsers() {
    return this.users;
  }

  public getUserById(id: string): User | undefined {
    return this.usersSignal().find(user => user.id === id);
  }

  public updateUser(id: string, request: UpdateUserRequest): User | null {
    const users = this.usersSignal();
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      return null;
    }

    const updatedUser: User = {
      ...users[userIndex],
      ...request
    };

    users[userIndex] = updatedUser;
    this.saveUsers(users);
    return updatedUser;
  }

  public getUserName(userId: string): string {
    const user = this.usersSignal().find(u => u.id === userId);
    return user ? user.name : 'Unknown User';
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private loadUsers(): void {
    const users = this.storageService.getUsers();
    this.usersSignal.set(users);
  }

  private saveUsers(users: User[]): void {
    this.storageService.saveUsers(users);
    this.usersSignal.set(users);
  }
}
