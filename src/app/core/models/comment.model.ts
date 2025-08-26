export interface Comment {
  id?: number; // Map to Id
  taskId: string; // Map to TaskId or DocumentId
  content: string; // Map to Text
  author: string; // Map to User.Email
  timestamp: string; // Map to Timestamp
  userId: number;
  mentions?: string[];
}