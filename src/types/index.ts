export type TaskStatus = 'Pending' | 'Submitted' | 'Done';

export interface Task {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: TaskStatus;
  mentor: string;
  submissionLink?: string;
  submissionNote?: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  date: string;
}

export type UserRole = 'Intern' | 'Mentor';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}