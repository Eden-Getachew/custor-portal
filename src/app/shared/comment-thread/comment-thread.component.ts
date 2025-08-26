import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentService } from '../../core/services/comment.service';
import { Comment } from '../../core/models/comment.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-comment-thread',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comment-thread.component.html',
  styleUrls: ['./comment-thread.component.css'],
})
export class CommentThreadComponent implements OnInit {
  @Input() taskId: string = '';
  comments: Comment[] = [];
  newComment: string = '';
  userAvatar: string = '';
  successMessage: string = '';
  errorMessage: string = '';

  constructor(private commentService: CommentService, public authService: AuthService) {}

  ngOnInit() {
    if (this.taskId && this.taskId.trim() !== '') {
      this.commentService.getComments(this.taskId).subscribe(comments => {
        this.comments = comments;
      });
    }
    // Mock avatar generation
    const userEmail = this.authService.getCurrentUser()?.email || 'User';
    this.userAvatar = `https://ui-avatars.com/api/?name=${userEmail.charAt(0)}&size=32&background=90caf9&color=FFFFFF`;
  }

  postComment() {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.newComment.trim()) {
      const currentUser = this.authService.getCurrentUser();
      if (!currentUser) {
        this.errorMessage = 'You must be logged in to post a comment.';
        setTimeout(() => this.errorMessage = '', 3000);
        return;
      }
      // Extract mentions as an array if needed, here assuming mentions are not used in UI yet
      const mentions: string[] = [];
      const comment: Comment = {
        taskId: this.taskId,
        content: this.newComment,
        userId: currentUser.userKey,
        mentions: mentions, // now an array
        author: currentUser.email,
        timestamp: new Date().toISOString()
      };
      this.commentService.postComment(comment).subscribe({
        next: () => {
          this.comments.push(comment);
          this.newComment = '';
          this.successMessage = 'Comment posted successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (err) => {
          this.errorMessage = err.error || 'Failed to post comment. Please try again.';
          setTimeout(() => this.errorMessage = '', 3000);
        }
      });
    } else {
      this.errorMessage = 'Comment cannot be empty.';
      setTimeout(() => this.errorMessage = '', 3000);
    }
  }

  deleteComment(commentId: string) {
    if (this.authService.hasRole('Mentor') || this.authService.hasRole('Admin')) {
      this.commentService.deleteComment(commentId).subscribe(() => {
        this.comments = this.comments.filter(c => c.id !== Number(commentId));
        alert('Comment deleted');
      });
    }
  }
}