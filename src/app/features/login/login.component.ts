import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  resetEmail: string = '';
  errorMessage: string = '';
  showResetModal: boolean = false;

  constructor(private authService: AuthService, private router: Router) {}

  login() {
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
          const role = this.authService.getCurrentUser()?.role;
          if (role === 'Admin') {
            this.router.navigateByUrl('/admin-management');
          } else {
            this.router.navigateByUrl('/kanban');
          }
        }, 
        error:()=> {
          this.errorMessage = 'Login failed,please try again';
        }
      });
    }
     
  resetPassword() {
    this.showResetModal = true;
  }

  sendResetLink() {
    if (this.resetEmail.trim()) {
      alert('Password reset link sent to ' + this.resetEmail);
      this.closeResetModal();
    } else {
      alert('Please enter your email');
    }
  }

  closeResetModal() {
    this.showResetModal = false;
    this.resetEmail = '';
  }
}