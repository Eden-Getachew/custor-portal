export interface User {
  userKey: number;
  email: string;
  role: 'Intern' | 'Mentor' | 'Admin';
}