export interface Task {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  modifiedAt: Date;
  state: TaskState;
  assignedUserId?: string;
}

export type TaskState = 'in queue' | 'in progress' | 'done';

export interface CreateTaskRequest {
  name: string;
  description: string;
  assignedUserId?: string;
}

export interface UpdateTaskRequest {
  name?: string;
  description?: string;
  state?: TaskState;
  assignedUserId?: string;
}
