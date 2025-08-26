import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { Task } from '../../core/models/task.model';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './progress.component.html',
  styleUrls: ['./progress.component.css'],
})
export class ProgressComponent implements OnInit {
  internProgress: { email: string; completed: number; total: number; completionRate: number; upcomingDeadlines: string[] }[] = [];
  filterTeam: string = '';
  filterPeriod: string = '';

  constructor(private taskService: TaskService, public authService: AuthService) {}

  ngOnInit() {
    this.loadProgress();
  }

  loadProgress() {
    this.taskService.getTasks().subscribe(tasks => {
      let filteredTasks = tasks;
      if (this.filterTeam) {
        // Mock team filtering (replace with actual team logic when available)
        filteredTasks = filteredTasks.filter(t => t.assignee.includes(this.filterTeam.toLowerCase()));
      }
      if (this.filterPeriod) {
        const now = new Date();
        let startDate: Date;
        if (this.filterPeriod === 'Last Week') {
          startDate = new Date(now.setDate(now.getDate() - 7));
        } else if (this.filterPeriod === 'Last Month') {
          startDate = new Date(now.setDate(now.getDate() - 30));
        }
        filteredTasks = filteredTasks.filter(t => new Date(t.deadline) >= startDate!);
      }
      const interns = [...new Set(filteredTasks.map(t => t.assignee))];
      this.internProgress = interns.map(email => {
        const internTasks = filteredTasks.filter(t => t.assignee === email);
        const completed = internTasks.filter(t => t.status === 'Done').length;
        const total = internTasks.length;
        const completionRate = total ? (completed / total) * 100 : 0;
        const upcomingDeadlines = internTasks
          .filter(t => t.status !== 'Done' && new Date(t.deadline) > new Date())
          .map(t => t.deadline)
          .sort();
        return { email, completed, total, completionRate, upcomingDeadlines };
      });
    });
  }

  generateReport() {
    alert('Report generated successfully');
  }
}