import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Pencil, Trash2, Check, X, Download } from 'lucide-react';
import {
  adminCreateTeam,
  adminUpdateTeam,
  adminDeleteTeam,
  adminReassignUser,
  adminGetTeamIdeas,
  getAllTeams,
  getAllUsers,
} from '../../lib/api';
import { Team, User, Idea } from '../../lib/types';

export default function AdminDashboard() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [newTeamName, setNewTeamName] = useState('');
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editTeamName, setEditTeamName] = useState('');
  const [selectedTeamForIdeas, setSelectedTeamForIdeas] = useState<string>('');
  const [teamIdeas, setTeamIdeas] = useState<Idea[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTeams(getAllTeams());
    setUsers(getAllUsers());
  };

  const handleCreateTeam = () => {
    setError('');
    setSuccess('');

    const response = adminCreateTeam(newTeamName, 'admin');

    if (response.success) {
      loadData();
      setNewTeamName('');
      setSuccess('Team created successfully!');
    } else {
      setError(response.error || 'Failed to create team');
    }
  };

  const handleEditTeam = (team: Team) => {
    setEditingTeamId(team.id);
    setEditTeamName(team.name);
    setError('');
  };

  const handleSaveTeam = (teamId: string) => {
    setError('');
    setSuccess('');

    const response = adminUpdateTeam(teamId, editTeamName);

    if (response.success) {
      loadData();
      setEditingTeamId(null);
      setSuccess('Team updated successfully!');
    } else {
      setError(response.error || 'Failed to update team');
    }
  };

  const handleCancelEdit = () => {
    setEditingTeamId(null);
    setEditTeamName('');
    setError('');
  };

  const handleDeleteTeam = (teamId: string) => {
    if (!confirm('Are you sure you want to delete this team? Users will be removed from it.')) {
      return;
    }

    setError('');
    setSuccess('');

    const response = adminDeleteTeam(teamId);

    if (response.success) {
      loadData();
      setSuccess('Team deleted successfully!');
    } else {
      setError(response.error || 'Failed to delete team');
    }
  };

  const handleReassignUser = (userId: string, newTeamId: string) => {
    setError('');
    setSuccess('');

    const teamId = newTeamId === 'none' ? null : newTeamId;
    const response = adminReassignUser(userId, teamId);

    if (response.success) {
      loadData();
      setSuccess('User reassigned successfully!');
    } else {
      setError(response.error || 'Failed to reassign user');
    }
  };

  const handleViewTeamIdeas = () => {
    if (!selectedTeamForIdeas) return;
    const ideas = adminGetTeamIdeas(selectedTeamForIdeas);
    setTeamIdeas(ideas);
  };

  const handleExportData = () => {
    const exportData = {
      users: users.map(u => ({
        ...u,
        password: '***hidden***' // Don't export passwords
      })),
      teams: teams,
      ideas: teamIdeas.length > 0 ? teamIdeas : adminGetTeamIdeas('all'),
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ideas-platform-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setSuccess('Data exported successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Admin Dashboard</h2>
          <p className="text-muted-foreground">Manage teams, users, and view team activities</p>
        </div>
        <Button onClick={handleExportData} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export All Data
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="teams">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="ideas">Team Ideas</TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Create New Team</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Team name"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                />
                <Button onClick={handleCreateTeam} disabled={!newTeamName.trim()}>
                  Create
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manage Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Team Name</TableHead>
                    <TableHead>Members</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams.map((team) => (
                    <TableRow key={team.id}>
                      <TableCell>
                        {editingTeamId === team.id ? (
                          <Input
                            value={editTeamName}
                            onChange={(e) => setEditTeamName(e.target.value)}
                            autoFocus
                          />
                        ) : (
                          team.name
                        )}
                      </TableCell>
                      <TableCell>
                        {users.filter(u => u.teamId === team.id).length}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingTeamId === team.id ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleSaveTeam(team.id)}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={handleCancelEdit}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEditTeam(team)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteTeam(team.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Manage User Teams</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Current Team</TableHead>
                    <TableHead>Reassign To</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => !u.isAdmin).map((user) => {
                    const userTeam = teams.find(t => t.id === user.teamId);
                    return (
                      <TableRow key={user.id}>
                        <TableCell>{user.firstName} {user.lastName}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{userTeam?.name || 'No team'}</TableCell>
                        <TableCell>
                          <Select
                            onValueChange={(value) => handleReassignUser(user.id, value)}
                            defaultValue={user.teamId || 'none'}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">No team</SelectItem>
                              {teams.map((team) => (
                                <SelectItem key={team.id} value={team.id}>
                                  {team.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ideas" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>View Team Ideas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Select value={selectedTeamForIdeas} onValueChange={setSelectedTeamForIdeas}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select a team" />
                  </SelectTrigger>
                  <SelectContent>
                    {teams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleViewTeamIdeas} disabled={!selectedTeamForIdeas}>
                  View Ideas
                </Button>
              </div>

              {teamIdeas.length > 0 && (
                <div className="space-y-4">
                  <h3>
                    {teams.find(t => t.id === selectedTeamForIdeas)?.name} Ideas ({teamIdeas.length})
                  </h3>
                  {teamIdeas.map((idea) => (
                    <Card key={idea.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm">
                            {idea.userName}
                          </CardTitle>
                          <span className="text-xs text-muted-foreground">
                            {new Date(idea.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="whitespace-pre-wrap">{idea.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {selectedTeamForIdeas && teamIdeas.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No ideas found for this team.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}