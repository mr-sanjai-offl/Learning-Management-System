import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Lock, MessageSquare, CheckCircle } from 'lucide-react';

interface ReflectionCommentProps {
  onSubmit: (comment: string) => void;
  isUnlocked: boolean;
  isCompleted: boolean;
  previousComment?: string;
}

const ReflectionComment: React.FC<ReflectionCommentProps> = ({
  onSubmit,
  isUnlocked,
  isCompleted,
  previousComment,
}) => {
  const [comment, setComment] = useState(previousComment || '');
  const [submitted, setSubmitted] = useState(isCompleted && !!previousComment);

  const minChars = 50;
  const charCount = comment.length;
  const isValid = charCount >= minChars;

  const handleSubmit = () => {
    if (!isValid) return;
    setSubmitted(true);
    onSubmit(comment);
  };

  if (!isUnlocked) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Lock className="h-12 w-12 mb-4" />
          <p className="text-center">Pass the quiz (70%) to unlock reflection</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-warning" />
          Daily Reflection
        </CardTitle>
        <CardDescription>
          Share what you learned today (minimum {minChars} characters)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="What did you learn today? What concepts stood out to you? How will you apply this knowledge?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          disabled={submitted}
          className="min-h-[120px] bg-secondary/50"
        />
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-sm ${isValid ? 'text-primary' : 'text-muted-foreground'}`}>
              {charCount}/{minChars} characters
            </span>
            {isValid && !submitted && (
              <CheckCircle className="h-4 w-4 text-primary" />
            )}
          </div>
          
          {!submitted ? (
            <Button
              onClick={handleSubmit}
              disabled={!isValid}
            >
              Save Reflection
            </Button>
          ) : (
            <div className="flex items-center gap-2 text-primary">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm">Saved</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReflectionComment;
