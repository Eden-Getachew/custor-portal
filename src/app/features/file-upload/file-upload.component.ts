import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { FileService } from '../../core/services/file.service';
import { AuthService } from '../../core/services/auth.service';
import { FileModel } from '../../core/models/file.model';
import { CommentThreadComponent } from '../../shared/comment-thread/comment-thread.component';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, FormsModule, CommentThreadComponent],
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.css'],
})
export class FileUploadComponent implements OnInit {
  files: FileModel[] = [];
  selectedFile: File | null = null;
  projectKey: number | null = null;
  fileType: string = '';
  maxSize = 5 * 1024 * 1024; // 5MB
  errorMessage: string = '';
  successMessage: string = '';
  private a_user_is_logged_in: boolean = false;
  addUserSuccess = '';
  addUserError = '';
  newUser = { email: '', password: '' };

  constructor(private fileService: FileService, public authService: AuthService) {}

  ngOnInit() {
    this.a_user_is_logged_in = this.authService.isAuthenticated();
    // Files are now loaded by the onProjectKeyChange method when the user types a key.
  }

  loadFiles() {
    if (!this.projectKey || this.projectKey <= 0) {
      this.files = []; // Clear the file list if the project key is invalid
      return;
    }

    this.fileService.getFiles(this.projectKey).subscribe({
      next: (files) => {
        this.files = files;
        this.errorMessage = ''; // Clear previous errors
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading files:', err);
        this.errorMessage = 'Failed to load files. Please check the project key.';
        this.files = []; // Clear files on error
      },
    });
  }

  onProjectKeyChange() {
    this.loadFiles();
  }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile = input.files[0];
      this.errorMessage = '';
      console.log('File selected:', this.selectedFile.name);
    }
  }

  uploadFile() {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.selectedFile || !this.fileType || !this.projectKey) {
      this.errorMessage = 'Please select a file, choose a file type, and enter a project key before uploading.';
      return;
    }

    if (this.selectedFile.size > this.maxSize) {
      this.errorMessage = 'File size exceeds limit of 5MB.';
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || !currentUser.userKey) {
      this.errorMessage = 'You must be logged in to upload files.';
      return;
    }

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('uploaderKey', currentUser.userKey.toString());
    formData.append('fileType', this.fileType);
    formData.append('version', (this.files.filter(f => f.name === this.selectedFile!.name).length + 1).toString());
    formData.append('isCurrent', 'true');

    this.fileService.uploadFile(formData, this.projectKey!).subscribe({
      next: (response: any) => {
        console.log('Upload response:', response);
        this.successMessage = `File uploaded successfully! File ID: ${response.fileKey}`;
        this.loadFiles();
        this.selectedFile = null;
        this.fileType = '';
      },
      error: (err: HttpErrorResponse) => {
        console.error('Upload error:', err);
        let errorMsg = 'File upload failed. Please try again.';
        if (err.status === 400) {
          errorMsg = err.error?.message || 'Invalid file, project key, or file type.';
        } else if (err.status === 404) {
          errorMsg = 'Project not found.';
        } else if (err.status === 401) {
          errorMsg = 'Unauthorized. Please log in again.';
        }
        this.errorMessage = errorMsg;
      },
    });
  }

  viewVersionHistory(fileName: string) {
    const versions = this.files.filter(f => f.name === fileName);
    console.log('Version history:', versions);
    alert('Version history: ' + JSON.stringify(versions, null, 2));
  }

  approveFile(file: FileModel) {
    console.log('Approve file:', file.name);
    // Placeholder: Implement approval logic via FileService
    alert('File approved: ' + file.name);
  }

  addUser() {
    this.addUserSuccess = '';
    this.addUserError = '';
    // TODO: Replace with actual user service call
    // this.userService.registerUser(this.newUser).subscribe({
    //   next: () => {
    //     this.addUserSuccess = 'User added successfully!';
    //     this.newUser = { email: '', password: '' };
    //   },
    //   error: (err) => {
    //     this.addUserError = err.error || 'Failed to add user.';
    //   }
    // });
    // Placeholder for demonstration:
    setTimeout(() => {
      this.addUserSuccess = 'User added successfully!';
      this.newUser = { email: '', password: '' };
    }, 500);
  }
}