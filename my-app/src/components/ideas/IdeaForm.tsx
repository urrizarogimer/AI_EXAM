import { useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../contexts/AuthContext';
import { createIdea } from '../../lib/api';

interface IdeaFormProps {
  onIdeaCreated: () => void;
}

export default function IdeaForm({ onIdeaCreated }: IdeaFormProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError('');

    const response = createIdea(content, user);

    if (response.success) {
      setContent('');
      onIdeaCreated();
    } else {
      setError(response.error || 'Failed to create idea');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share Your Idea</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="idea">Your Idea (minimum 5 characters)</Label>
            <Textarea
              id="idea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Type your idea here..."
              className="min-h-[120px]"
              required
            />
          </div>

          <Button type="submit" className="w-full">
            Submit Idea
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}