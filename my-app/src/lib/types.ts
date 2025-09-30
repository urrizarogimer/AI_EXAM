export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  teamId: string | null;
  isAdmin: boolean;
}

export interface Team {
  id: string;
  name: string;
  createdBy: string;
}

export interface Idea {
  id: string;
  content: string;
  userId: string;
  userName: string;
  createdAt: string;
}