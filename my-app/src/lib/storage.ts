import { User, Team, Idea } from './types';

const STORAGE_KEYS = {
  USERS: 'app_users',
  TEAMS: 'app_teams',
  IDEAS: 'app_ideas',
  CURRENT_USER: 'app_current_user',
};

// Initialize default admin user
const initializeDefaultData = () => {
  const users = getUsers();
  if (users.length === 0) {
    const adminUser: User = {
      id: '1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@example.com',
      password: 'admin123',
      teamId: null,
      isAdmin: true,
    };
    saveUsers([adminUser]);
  }

  const teams = getTeams();
  if (teams.length === 0) {
    const defaultTeams: Team[] = [
      { id: '1', name: 'Engineering', createdBy: '1' },
      { id: '2', name: 'Design', createdBy: '1' },
      { id: '3', name: 'Marketing', createdBy: '1' },
    ];
    saveTeams(defaultTeams);
  }
};

// Users
export const getUsers = (): User[] => {
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: User[]): void => {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
};

export const addUser = (user: User): void => {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
};

export const updateUser = (userId: string, updates: Partial<User>): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === userId);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    saveUsers(users);
  }
};

// Teams
export const getTeams = (): Team[] => {
  const data = localStorage.getItem(STORAGE_KEYS.TEAMS);
  return data ? JSON.parse(data) : [];
};

export const saveTeams = (teams: Team[]): void => {
  localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
};

export const addTeam = (team: Team): void => {
  const teams = getTeams();
  teams.push(team);
  saveTeams(teams);
};

export const updateTeam = (teamId: string, updates: Partial<Team>): void => {
  const teams = getTeams();
  const index = teams.findIndex(t => t.id === teamId);
  if (index !== -1) {
    teams[index] = { ...teams[index], ...updates };
    saveTeams(teams);
  }
};

export const deleteTeam = (teamId: string): void => {
  const teams = getTeams();
  const filtered = teams.filter(t => t.id !== teamId);
  saveTeams(filtered);
  
  // Remove team from users
  const users = getUsers();
  users.forEach(user => {
    if (user.teamId === teamId) {
      user.teamId = null;
    }
  });
  saveUsers(users);
};

// Ideas
export const getIdeas = (): Idea[] => {
  const data = localStorage.getItem(STORAGE_KEYS.IDEAS);
  return data ? JSON.parse(data) : [];
};

export const saveIdeas = (ideas: Idea[]): void => {
  localStorage.setItem(STORAGE_KEYS.IDEAS, JSON.stringify(ideas));
};

export const addIdea = (idea: Idea): void => {
  const ideas = getIdeas();
  ideas.push(idea);
  saveIdeas(ideas);
};

export const updateIdea = (ideaId: string, content: string): void => {
  const ideas = getIdeas();
  const index = ideas.findIndex(i => i.id === ideaId);
  if (index !== -1) {
    ideas[index].content = content;
    saveIdeas(ideas);
  }
};

export const deleteIdea = (ideaId: string): void => {
  const ideas = getIdeas();
  const filtered = ideas.filter(i => i.id !== ideaId);
  saveIdeas(filtered);
};

// Current User
export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

// Initialize on import
initializeDefaultData();