import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getIdeasForUser, updateIdeaContent, deleteIdeaById } from '../../lib/api';
import { Idea } from '../../lib/types';

interface IdeasListProps {
  refreshTrigger: number;
}

export default function IdeasList({ refreshTrigger }: IdeasListProps) {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      const userIdeas = getIdeasForUser(user);
      setIdeas(userIdeas.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    }
  }, [user, refreshTrigger]);

  const handleEdit = (idea: Idea) => {
    setEditingId(idea.id);
    setEditContent(idea.content);
    setError('');
  };

  const handleSaveEdit = (ideaId: string) => {
    if (!user) return;

    const response = updateIdeaContent(ideaId, editContent, user.id);
    
    if (response.success) {
      setIdeas(ideas.map(i => 
        i.id === ideaId ? { ...i, content: editContent } : i
      ));
      setEditingId(null);
      setError('');
    } else {
      setError(response.error || 'Failed to update idea');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
    setError('');
  };

  const handleDelete = (ideaId: string) => {
    if (!user) return;
    if (!confirm('Are you sure you want to delete this idea?')) return;

    const response = deleteIdeaById(ideaId, user.id);
    
    if (response.success) {
      setIdeas(ideas.filter(i => i.id !== ideaId));
      setError('');
    } else {
      setError(response.error || 'Failed to delete idea');
    }
  };

  if (ideas.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            No ideas yet. Be the first to share!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {ideas.map((idea) => (
        <Card key={idea.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-sm text-muted-foreground">
                  {idea.userName}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {new Date(idea.createdAt).toLocaleString()}
                </p>
              </div>
              {user?.id === idea.userId && (
                <div className="flex gap-2">
                  {editingId === idea.id ? (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSaveEdit(idea.id)}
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
                    </>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(idea)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(idea.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {editingId === idea.id ? (
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[80px]"
                autoFocus
              />
            ) : (
              <p className="whitespace-pre-wrap">{idea.content}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}