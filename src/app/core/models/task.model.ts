export interface Task {
  id: string; // Map to TaskKey
  title: string;
  description: string;
  status: 'To Do' | 'In Progress' | 'In Review' | 'Done';
  priority: 'High' | 'Medium' | 'Low';
  assignee: string; // Map to TaskAssignees.User.Email
  deadline: string;
  projectKey: number;
  creatorKey: number;
}