import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';
import { TaskService } from '../../core/services/task.service';
import { FileService } from '../../core/services/file.service';
import { AuthService } from '../../core/services/auth.service';
import { Task } from '../../core/models/task.model';
import { FileModel } from '../../core/models/file.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  tasks: Task[] = [];
  files: FileModel[] = [];
  taskStats = { todo: 0, inProgress: 0, inReview: 0, done: 0 };
  recentFiles: FileModel[] = [];

  constructor(
    private taskService: TaskService,
    private fileService: FileService,
    public authService: AuthService
  ) {
    Chart.register(...registerables);
  }

  ngOnInit() {
    this.taskService.getTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.taskStats = {
        todo: tasks.filter(t => t.status === 'To Do').length,
        inProgress: tasks.filter(t => t.status === 'In Progress').length,
        inReview: tasks.filter(t => t.status === 'In Review').length,
        done: tasks.filter(t => t.status === 'Done').length,
      };
      this.renderChart();
    });

    /*
    // TODO: This requires a backend endpoint to fetch files across all projects.
    this.fileService.getFiles(1).subscribe(files => { // Temporarily using project 1
      this.files = files;
      this.recentFiles = files
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);
    });
    */
  }

  renderChart() {
    const ctx = document.getElementById('task-progress-chart') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['To Do', 'In Progress', 'In Review', 'Done'],
        datasets: [{
          label: 'Task Status',
          data: [this.taskStats.todo, this.taskStats.inProgress, this.taskStats.inReview, this.taskStats.done],
          backgroundColor: ['#90caf9', '#42a5f5', '#1e88e5', '#1565c0'],
        }],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }
}