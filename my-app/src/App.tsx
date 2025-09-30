import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import IdeaForm from './components/ideas/IdeaForm';
import IdeasList from './components/ideas/IdeasList';
import TeamSelector from './components/teams/TeamSelector';
import AdminDashboard from './components/admin/AdminDashboard';
import { Button } from './components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { LogOut, Lightbulb, Users, Shield } from 'lucide-react';
import armadaLogo from 'figma:asset/067dc5023643f31e54376cfbb19f887bd7541489.png';

function AppContent() {
  const { user, logout } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleAuthSuccess = () => {
    // Auth success handled by context
  };

  const handleLogout = () => {
    logout();
    setAuthMode('login');
  };

  const handleIdeaCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30 p-4">
        {authMode === 'login' ? (
          <Login
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={() => setAuthMode('register')}
          />
        ) : (
          <Register
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setAuthMode('login')}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="bg-background border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={armadaLogo} alt="Armada Logics" className="h-10" />
              <div>
                <h1 className="text-lg">Ideas Platform</h1>
                <p className="text-sm text-muted-foreground">
                  Welcome, {user.firstName} {user.lastName}
                  {user.isAdmin && <span className="ml-2 text-primary">(Admin)</span>}
                </p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {user.isAdmin ? (
          <Tabs defaultValue="ideas" className="space-y-6">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="ideas">
                <Lightbulb className="h-4 w-4 mr-2" />
                Ideas
              </TabsTrigger>
              <TabsTrigger value="teams">
                <Users className="h-4 w-4 mr-2" />
                Teams
              </TabsTrigger>
              <TabsTrigger value="admin">
                <Shield className="h-4 w-4 mr-2" />
                Admin
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ideas" className="space-y-6">
              <div className="max-w-3xl mx-auto space-y-6">
                <IdeaForm onIdeaCreated={handleIdeaCreated} />
                <div>
                  <h2 className="mb-4">All Ideas</h2>
                  <IdeasList refreshTrigger={refreshTrigger} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="teams">
              <div className="max-w-4xl mx-auto">
                <TeamSelector />
              </div>
            </TabsContent>

            <TabsContent value="admin">
              <div className="max-w-6xl mx-auto">
                <AdminDashboard />
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <Tabs defaultValue="ideas" className="space-y-6">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
              <TabsTrigger value="ideas">
                <Lightbulb className="h-4 w-4 mr-2" />
                Ideas
              </TabsTrigger>
              <TabsTrigger value="teams">
                <Users className="h-4 w-4 mr-2" />
                Teams
              </TabsTrigger>
            </TabsList>

            <TabsContent value="ideas" className="space-y-6">
              <div className="max-w-3xl mx-auto space-y-6">
                <IdeaForm onIdeaCreated={handleIdeaCreated} />
                <div>
                  <h2 className="mb-4">
                    {user.teamId ? 'Team Ideas' : 'All Ideas'}
                  </h2>
                  <IdeasList refreshTrigger={refreshTrigger} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="teams">
              <div className="max-w-4xl mx-auto">
                <TeamSelector />
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}