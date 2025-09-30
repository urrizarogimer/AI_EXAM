import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '../../contexts/AuthContext';
import { getAllTeams, joinTeam, createTeam } from '../../lib/api';
import { Team } from '../../lib/types';
import { getUsers } from '../../lib/storage';

export default function TeamSelector() {
  const { user, setUser } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [newTeamName, setNewTeamName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentTeamName, setCurrentTeamName] = useState<string>('');

  useEffect(() => {
    loadTeams();
  }, []);

  useEffect(() => {
    if (user?.teamId) {
      const team = teams.find(t => t.id === user.teamId);
      setCurrentTeamName(team?.name || '');
    }
  }, [user, teams]);

  const loadTeams = () => {
    const allTeams = getAllTeams();
    setTeams(allTeams);
  };

  const handleJoinTeam = () => {
    if (!user || !selectedTeamId) return;

    setError('');
    setSuccess('');

    const response = joinTeam(selectedTeamId, user);

    if (response.success) {
      // Update user in context
      const updatedUsers = getUsers();
      const updatedUser = updatedUsers.find(u => u.id === user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
      setSuccess('Successfully joined team!');
      setSelectedTeamId('');
    } else {
      setError(response.error || 'Failed to join team');
    }
  };

  const handleCreateTeam = () => {
    if (!user) return;

    setError('');
    setSuccess('');

    const response = createTeam(newTeamName, user);

    if (response.success) {
      loadTeams();
      // Update user in context
      const updatedUsers = getUsers();
      const updatedUser = updatedUsers.find(u => u.id === user.id);
      if (updatedUser) {
        setUser(updatedUser);
      }
      setSuccess('Team created and joined successfully!');
      setNewTeamName('');
    } else {
      setError(response.error || 'Failed to create team');
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Join a Team</CardTitle>
          <CardDescription>Select an existing team to join</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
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

          {currentTeamName && (
            <Alert>
              <AlertDescription>
                Current team: <strong>{currentTeamName}</strong>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label>Select Team</Label>
            <Select value={selectedTeamId} onValueChange={setSelectedTeamId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleJoinTeam} disabled={!selectedTeamId} className="w-full">
            Join Team
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create New Team</CardTitle>
          <CardDescription>Start your own team</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="teamName">Team Name</Label>
            <Input
              id="teamName"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="Enter team name"
            />
          </div>

          <Button onClick={handleCreateTeam} disabled={!newTeamName.trim()} className="w-full">
            Create Team
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}