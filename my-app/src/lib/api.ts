import { User, Team, Idea } from './types';
import * as storage from './storage';

// Simulated API responses
interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// Auth API
export const registerUser = (
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  confirmPassword: string
): ApiResponse<User> => {
  // Validation
  if (!firstName || !lastName || !email || !password) {
    return { success: false, error: 'All fields are required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { success: false, error: 'Invalid email format' };
  }

  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters' };
  }

  if (password !== confirmPassword) {
    return { success: false, error: 'Passwords do not match' };
  }

  const users = storage.getUsers();
  if (users.some(u => u.email === email)) {
    return { success: false, error: 'Email already registered' };
  }

  const newUser: User = {
    id: Date.now().toString(),
    firstName,
    lastName,
    email,
    password,
    teamId: null,
    isAdmin: false,
  };

  storage.addUser(newUser);
  return { success: true, data: newUser };
};

export const loginUser = (email: string, password: string): ApiResponse<User> => {
  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  const users = storage.getUsers();
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  storage.setCurrentUser(user);
  return { success: true, data: user };
};

export const logoutUser = (): void => {
  storage.setCurrentUser(null);
};

// Ideas API
export const createIdea = (content: string, user: User): ApiResponse<Idea> => {
  if (!content || content.trim().length < 5) {
    return { success: false, error: 'Idea must be at least 5 characters' };
  }

  const newIdea: Idea = {
    id: Date.now().toString(),
    content: content.trim(),
    userId: user.id,
    userName: `${user.firstName} ${user.lastName}`,
    createdAt: new Date().toISOString(),
  };

  storage.addIdea(newIdea);
  return { success: true, data: newIdea };
};

export const getIdeasForUser = (user: User): Idea[] => {
  const allIdeas = storage.getIdeas();
  
  // If user is not in a team, show all ideas
  if (!user.teamId) {
    return allIdeas;
  }

  // Show ideas from team members
  const users = storage.getUsers();
  const teamUserIds = users
    .filter(u => u.teamId === user.teamId)
    .map(u => u.id);

  return allIdeas.filter(idea => teamUserIds.includes(idea.userId));
};

export const updateIdeaContent = (
  ideaId: string,
  content: string,
  userId: string
): ApiResponse => {
  if (!content || content.trim().length < 5) {
    return { success: false, error: 'Idea must be at least 5 characters' };
  }

  const ideas = storage.getIdeas();
  const idea = ideas.find(i => i.id === ideaId);

  if (!idea) {
    return { success: false, error: 'Idea not found' };
  }

  if (idea.userId !== userId) {
    return { success: false, error: 'Unauthorized to edit this idea' };
  }

  storage.updateIdea(ideaId, content.trim());
  return { success: true };
};

export const deleteIdeaById = (ideaId: string, userId: string): ApiResponse => {
  const ideas = storage.getIdeas();
  const idea = ideas.find(i => i.id === ideaId);

  if (!idea) {
    return { success: false, error: 'Idea not found' };
  }

  if (idea.userId !== userId) {
    return { success: false, error: 'Unauthorized to delete this idea' };
  }

  storage.deleteIdea(ideaId);
  return { success: true };
};

// Teams API
export const getAllTeams = (): Team[] => {
  return storage.getTeams();
};

export const joinTeam = (teamId: string, user: User): ApiResponse => {
  const teams = storage.getTeams();
  const team = teams.find(t => t.id === teamId);

  if (!team) {
    return { success: false, error: 'Team not found' };
  }

  storage.updateUser(user.id, { teamId });
  return { success: true };
};

export const createTeam = (name: string, user: User): ApiResponse<Team> => {
  if (!name || name.trim().length === 0) {
    return { success: false, error: 'Team name is required' };
  }

  const teams = storage.getTeams();
  if (teams.some(t => t.name.toLowerCase() === name.trim().toLowerCase())) {
    return { success: false, error: 'Team name already exists' };
  }

  const newTeam: Team = {
    id: Date.now().toString(),
    name: name.trim(),
    createdBy: user.id,
  };

  storage.addTeam(newTeam);
  
  // Automatically add user to the team
  storage.updateUser(user.id, { teamId: newTeam.id });

  return { success: true, data: newTeam };
};

// Admin API
export const adminCreateTeam = (name: string, adminId: string): ApiResponse<Team> => {
  if (!name || name.trim().length === 0) {
    return { success: false, error: 'Team name is required' };
  }

  const teams = storage.getTeams();
  if (teams.some(t => t.name.toLowerCase() === name.trim().toLowerCase())) {
    return { success: false, error: 'Team name already exists' };
  }

  const newTeam: Team = {
    id: Date.now().toString(),
    name: name.trim(),
    createdBy: adminId,
  };

  storage.addTeam(newTeam);
  return { success: true, data: newTeam };
};

export const adminUpdateTeam = (teamId: string, name: string): ApiResponse => {
  if (!name || name.trim().length === 0) {
    return { success: false, error: 'Team name is required' };
  }

  const teams = storage.getTeams();
  const existingTeam = teams.find(
    t => t.name.toLowerCase() === name.trim().toLowerCase() && t.id !== teamId
  );

  if (existingTeam) {
    return { success: false, error: 'Team name already exists' };
  }

  storage.updateTeam(teamId, { name: name.trim() });
  return { success: true };
};

export const adminDeleteTeam = (teamId: string): ApiResponse => {
  storage.deleteTeam(teamId);
  return { success: true };
};

export const adminReassignUser = (userId: string, teamId: string | null): ApiResponse => {
  storage.updateUser(userId, { teamId });
  return { success: true };
};

export const adminGetTeamIdeas = (teamId: string): Idea[] => {
  const allIdeas = storage.getIdeas();
  
  // Return all ideas if teamId is 'all'
  if (teamId === 'all') {
    return allIdeas;
  }
  
  const users = storage.getUsers();
  const teamUserIds = users
    .filter(u => u.teamId === teamId)
    .map(u => u.id);

  return allIdeas.filter(idea => teamUserIds.includes(idea.userId));
};

export const getAllUsers = (): User[] => {
  return storage.getUsers();
};