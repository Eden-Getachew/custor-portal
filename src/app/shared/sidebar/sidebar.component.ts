import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent {
  isCollapsed = false;
  @Output() toggle = new EventEmitter<boolean>();

  constructor(
    public authService: AuthService,
    public router: Router
  ) {}

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.toggle.emit(this.isCollapsed);
  }

  navigateTo(page: string) {
    if (page === 'logout') {
      this.authService.logout();
    } else {
      this.router.navigate([`/${page}`]);
    }
  }
}