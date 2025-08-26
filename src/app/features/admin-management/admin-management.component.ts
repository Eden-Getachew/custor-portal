import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/User.service';
import { User } from '../../core/models/user.model';
import {observable,of} from 'rxjs';

@Component({
  selector: 'app-admin-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-management.component.html',
  styleUrls: ['./admin-management.component.css'],
})
export class AdminManagementComponent implements OnInit {
  users: User[] = [
    
  ];
  newUser: { email: string; role: 'Intern' | 'Mentor' | 'Admin'; password: string } = {
    email: '',
    role: 'Intern',
    password: '',
  };

  constructor(public authService: AuthService, private userService: UserService) {}

  ngOnInit() {
    this.userService.getUsers().subscribe(users => {
      this.users = users;
    });
  }

  addUser() {
    if (this.newUser.email && this.newUser.password && this.authService.hasRole('Admin')) {
      const user: User = { userKey: 0, email: this.newUser.email, role: this.newUser.role };
      this.userService.addUser(user, this.newUser.password).subscribe(() => {
        this.users.push(user);
        alert('User added: ' + user.email);
        this.newUser = { email: '', role: 'Intern', password: '' };
      });
    } else {
      alert('Please fill in all fields');
    }
  }

  updateRole(user: User) {
    if (this.authService.hasRole('Admin')) {
      this.userService.updateRole(user).subscribe(() => {
        alert('Role updated for ' + user.email + ' to ' + user.role);
      });
    }
  }

  updateRoles() {
    if (this.authService.hasRole('Admin')) {
      alert('Roles updated successfully'); // Batch update if needed
    }
  }
}