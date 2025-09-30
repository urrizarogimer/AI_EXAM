# Ideas Platform - Full-Stack Application

A comprehensive ideas management platform with user authentication, team collaboration, and admin controls.

## 🚀 Features

### Authentication System
- **User Registration**: Create accounts with first name, last name, email, and password
- **Login/Logout**: Secure authentication with session management
- **Validation**: 
  - Required fields validation
  - Email format validation
  - Unique email checking
  - Password minimum length (6 characters)
  - Password confirmation matching

### Ideas Management
- **Create Ideas**: Share ideas with minimum 5 character requirement
- **View Ideas**: See all ideas with author names and timestamps
- **Edit Ideas**: Inline editing for your own ideas only
- **Delete Ideas**: Remove your own ideas with confirmation
- **Real-time Updates**: Automatic UI refresh after all CRUD operations

### Team Collaboration
- **Join Teams**: Select from existing teams via dropdown
- **Create Teams**: Form new teams with unique names
- **Auto-Join**: Automatically join teams you create
- **Single Team Membership**: Users can only belong to one team at a time
- **Team Filtering**: See only ideas from your team members when in a team

### Admin Dashboard
- **Team CRUD**: Create, rename, and delete teams
- **User Management**: Reassign users between teams
- **Team Analytics**: View all ideas by team
- **Data Export**: Export all application data to JSON

## 📁 Project Structure

```
├── App.tsx                      # Main application component
├── components/
│   ├── admin/
│   │   └── AdminDashboard.tsx   # Admin controls
│   ├── auth/
│   │   ├── Login.tsx           # Login form
│   │   └── Register.tsx        # Registration form
│   ├── ideas/
│   │   ├── IdeaForm.tsx        # Create idea form
│   │   └── IdeasList.tsx       # Display ideas list
│   └── teams/
│       └── TeamSelector.tsx    # Join/create teams
├── contexts/
│   └── AuthContext.tsx         # Authentication state management
├── lib/
│   ├── api.ts                  # Simulated API endpoints
│   ├── storage.ts              # localStorage operations
│   └── types.ts                # TypeScript interfaces
└── styles/
    └── globals.css             # Tailwind CSS configuration
```

## 🔧 Technical Stack

### Frontend
- **React 18**: UI framework with hooks
- **TypeScript**: Type-safe development
- **Tailwind CSS v4**: Utility-first styling
- **shadcn/ui**: Pre-built UI components
- **Lucide React**: Icon library

### State Management
- **React Context API**: Global authentication state
- **React Hooks**: Local component state (useState, useEffect)

### Data Persistence
- **localStorage**: Client-side data storage
- **In-memory state**: Runtime data management

### Architecture
- **Simulated Express API**: API-style functions for CRUD operations
- **Separation of Concerns**: Distinct layers for UI, business logic, and data

## 📦 Data Models

### User
```typescript
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  teamId: string | null;
  isAdmin: boolean;
}
```

### Team
```typescript
interface Team {
  id: string;
  name: string;
  createdBy: string;
}
```

### Idea
```typescript
interface Idea {
  id: string;
  content: string;
  userId: string;
  userName: string;
  createdAt: string;
}
```

## 🔐 Default Admin Account

- **Email**: admin@example.com
- **Password**: admin123

## 🎯 API Endpoints (Simulated)

### Authentication
- `registerUser(firstName, lastName, email, password, confirmPassword)` - Register new user
- `loginUser(email, password)` - Authenticate user
- `logoutUser()` - End user session

### Ideas
- `createIdea(content, user)` - Create new idea
- `getIdeasForUser(user)` - Get ideas visible to user
- `updateIdeaContent(ideaId, content, userId)` - Update idea
- `deleteIdeaById(ideaId, userId)` - Delete idea

### Teams
- `getAllTeams()` - Get all teams
- `joinTeam(teamId, user)` - Join existing team
- `createTeam(name, user)` - Create new team

### Admin
- `adminCreateTeam(name, adminId)` - Admin create team
- `adminUpdateTeam(teamId, name)` - Admin rename team
- `adminDeleteTeam(teamId)` - Admin delete team
- `adminReassignUser(userId, teamId)` - Admin reassign user
- `adminGetTeamIdeas(teamId)` - Admin view team ideas
- `getAllUsers()` - Get all users

## 🚦 User Stories Implemented

### Authentication
✅ Register with first name, last name, email, and password  
✅ Validate registration details  
✅ Login with email and password  
✅ See error messages when login fails  
✅ See welcome message with name when logged in  

### Ideas Management
✅ Add new idea with minimum 5 characters  
✅ See list of all submitted ideas with author names  
✅ See edit/delete buttons only on own ideas  
✅ Edit ideas with same validations  
✅ Delete ideas permanently  
✅ Page updates after create/edit/delete  

### Team Collaboration
✅ Join team from dropdown of existing teams  
✅ Create new team with unique name  
✅ Auto-add to created team  
✅ Belong to only one team at a time  
✅ See ideas from team members  

### Admin Features
✅ Create new teams  
✅ Update team names  
✅ Delete teams  
✅ Reassign users to different teams  
✅ View all ideas by team  

## 🎨 UI Components

### shadcn/ui Components Used
- Alert & Alert Dialog
- Button
- Card
- Input & Textarea
- Label
- Select
- Table
- Tabs
- and more...

### Custom Components
- Login/Register forms
- Idea creation/editing
- Team selector
- Admin dashboard

## 💾 Data Persistence

All data is stored in localStorage with the following keys:
- `app_users` - User accounts
- `app_teams` - Team information
- `app_ideas` - Submitted ideas
- `app_current_user` - Active session

## 🔄 Data Flow

1. **User Action** → Component event handler
2. **Component** → API function call (`lib/api.ts`)
3. **API Function** → Storage operation (`lib/storage.ts`)
4. **Storage** → localStorage read/write
5. **State Update** → Component re-render
6. **UI Update** → User sees changes

## 🛠️ Development Notes

### Key Features
- **Type Safety**: Full TypeScript implementation
- **Validation**: Comprehensive input validation
- **Error Handling**: User-friendly error messages
- **Responsive Design**: Mobile-friendly layouts
- **Accessibility**: Semantic HTML and ARIA labels

### Best Practices
- Component separation and reusability
- Context for global state
- Custom hooks for auth logic
- Consistent naming conventions
- Clean code architecture

## 📝 Usage Guide

### For Regular Users
1. Register a new account or login
2. Create and share ideas (minimum 5 characters)
3. Edit or delete your own ideas
4. Join an existing team or create a new one
5. View ideas from your team members

### For Admins
1. Login with admin credentials
2. Access the Admin tab
3. Manage teams (create, rename, delete)
4. Reassign users between teams
5. View ideas by team
6. Export all application data

## 🔒 Security Notes

⚠️ **Important**: This is a demo application with client-side storage only.

- Passwords are stored in plain text in localStorage
- No server-side validation
- No encryption
- Not suitable for production use with real user data
- Do not use for collecting PII or sensitive information

For production use, implement:
- Server-side authentication
- Password hashing (bcrypt)
- JWT tokens
- Database storage
- HTTPS
- Input sanitization
- CSRF protection

## 🎯 Future Enhancements

- Backend API integration (Node.js/Express)
- Database persistence (PostgreSQL/MongoDB)
- Real-time collaboration (WebSockets)
- File attachments for ideas
- Comments and reactions
- Email notifications
- Advanced search and filtering
- Analytics dashboard
- User profiles
- Team chat
- Idea voting system

## 📄 License

This project is part of a full-stack development demonstration.

## 🤝 Contributing

This is a demonstration project. For production use, please implement proper backend infrastructure and security measures.

---

**Built with React, TypeScript, and Tailwind CSS**  
**Powered by Armada Logics**