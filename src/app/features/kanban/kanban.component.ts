import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, moveItemInArray, transferArrayItem, DragDropModule } from '@angular/cdk/drag-drop';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/User.service';
import { Task } from '../../core/models/task.model';
import { User } from '../../core/models/user.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './kanban.component.html',
  styleUrls: ['./kanban.component.css'],
})
export class KanbanComponent implements OnInit {
  todo: Task[] = [];
  inProgress: Task[] = [];
  inReview: Task[] = [];
  done: Task[] = [];
  users: User[] = [];
  assignees: string[] = [];
  filterAssignee: string = '';
  filterPriority: string = '';
  showTaskModal: boolean = false;
  successMessage: string = '';
  errorMessage: string = '';
  newTask: Task = {
    id: '',
    title: '',
    description: '',
    status: 'To Do',
    priority: 'Medium',
    assignee: '',
    deadline: '',
    projectKey: 0,
    creatorKey: 0
  };
  newTaskAssigneeKey: number | null = null;
  projectKey: number = 1; // Default project key, change as needed

  constructor(private taskService: TaskService, public authService: AuthService, private userService: UserService) {}

  ngOnInit() {
    this.loadTasks();
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe(users => {
      console.log('Fetched users:', users);
      this.users = users;
      this.assignees = this.users.map(u => u.email);
    });
  }

  loadTasks() {
    this.taskService.getTasks().subscribe(tasks => {
      const currentUser = this.authService.getCurrentUser();
      if (currentUser && currentUser.role === 'Intern') {
        const internTasks = tasks.filter(task => task.assignee === currentUser.email);
        this.applyFilters(internTasks);
      } else {
        this.applyFilters(tasks);
      }
    });
  }

  applyFilters(tasks: Task[]) {
    let filteredTasks = tasks;
    if (this.filterAssignee) {
      filteredTasks = filteredTasks.filter(t => t.assignee === this.filterAssignee);
    }
    if (this.filterPriority) {
      filteredTasks = filteredTasks.filter(t => t.priority === this.filterPriority);
    }
    this.todo = filteredTasks.filter(t => t.status === 'To Do');
    this.inProgress = filteredTasks.filter(t => t.status === 'In Progress');
    this.inReview = filteredTasks.filter(t => t.status === 'In Review');
    this.done = filteredTasks.filter(t => t.status === 'Done');
  }

  drop(event: CdkDragDrop<Task[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      const task = event.container.data[event.currentIndex];
      task.status = event.container.id as Task['status'];
      this.taskService.updateTask(task).subscribe(() => {
        this.loadTasks();
      });
    }
  }

  openTaskModal() {
    this.showTaskModal = true;
  }

  closeTaskModal() {
    this.showTaskModal = false;
    this.newTask = {
      id: '',
      title: '',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: '',
      deadline: '',
      projectKey: 0,
      creatorKey: 0
    };
    this.newTaskAssigneeKey = null;
  }

  createTask() {
    this.successMessage = '';
    this.errorMessage = '';

    const currentUser = this.authService.getCurrentUser();
    console.log('KanbanComponent: currentUser object:', currentUser);

    if (!currentUser || !currentUser.userKey) {
      this.errorMessage = 'You must be logged in to create a task.';
      setTimeout(() => this.errorMessage = '', 3000);
      return;
    }

    if (this.newTask.title && this.newTaskAssigneeKey && this.newTask.deadline) {
      const payload = {
        ...this.newTask,
        projectKey: this.projectKey,
        creatorKey: currentUser.userKey,
        assigneeKey: this.newTaskAssigneeKey
      };
      
      this.taskService.createTask(payload).subscribe({
        next: () => {
          this.loadTasks();
          this.successMessage = 'Task created successfully!';
          setTimeout(() => {
            this.closeTaskModal();
            this.successMessage = '';
          }, 2000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to create task. Please try again.';
          setTimeout(() => (this.errorMessage = ''), 3000);
        },
      });
    } else {
      this.errorMessage = 'Please fill in all required fields.';
      setTimeout(() => (this.errorMessage = ''), 3000);
    }
  }

  approveTask(task: Task) {
    task.status = 'Done';
    this.taskService.updateTask(task).subscribe(() => {
      this.inReview = this.inReview.filter(t => t.id !== task.id);
      this.done.push(task);
      alert('Task approved');
    });
  }

  rejectTask(task: Task) {
    task.status = 'To Do';
    this.taskService.updateTask(task).subscribe(() => {
      this.inReview = this.inReview.filter(t => t.id !== task.id);
      this.todo.push(task);
      alert('Task rejected');
    });
  }

  filterTasks() {
    this.loadTasks();
  }
}