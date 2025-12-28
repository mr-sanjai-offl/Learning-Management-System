import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, HelpCircle, Lock, Trophy } from 'lucide-react';
import { QuizQuestion } from '@/types/database';

interface QuizSectionProps {
  questions: QuizQuestion[];
  onComplete: (score: number, answers: Record<string, string | boolean>) => void;
  isUnlocked: boolean;
  isCompleted: boolean;
  previousScore?: number;
}

const QuizSection: React.FC<QuizSectionProps> = ({
  questions,
  onComplete,
  isUnlocked,
  isCompleted,
  previousScore,
}) => {
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [submitted, setSubmitted] = useState(isCompleted);
  const [score, setScore] = useState<number | null>(previousScore || null);
  const [showResults, setShowResults] = useState(isCompleted);

  const handleAnswer = (questionId: string, answer: string | boolean) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((q) => {
      const userAnswer = answers[q.id];
      if (q.type === 'true_false') {
        if (userAnswer === String(q.correct_answer)) {
          correct++;
        }
      } else {
        if (userAnswer === q.correct_answer) {
          correct++;
        }
      }
    });

    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    setSubmitted(true);
    setShowResults(true);
    onComplete(finalScore, answers);
  };

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);
  const passed = score !== null && score >= 70;

  if (!isUnlocked) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Lock className="h-12 w-12 mb-4" />
          <p className="text-center">Complete the video to unlock the quiz</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-accent" />
              Knowledge Quiz
            </CardTitle>
            <CardDescription>
              Answer all questions correctly (70% to pass)
            </CardDescription>
          </div>
          {submitted && score !== null && (
            <Badge variant={passed ? 'default' : 'destructive'} className="text-lg px-3 py-1">
              {score}%
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {submitted && score !== null && (
          <div className={`p-4 rounded-lg flex items-center gap-3 ${
            passed ? 'bg-primary/10 text-primary' : 'bg-destructive/10 text-destructive'
          }`}>
            {passed ? (
              <>
                <Trophy className="h-6 w-6" />
                <div>
                  <p className="font-medium">Congratulations! You passed!</p>
                  <p className="text-sm opacity-80">You scored {score}% ({Math.round(score * questions.length / 100)}/{questions.length} correct)</p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="h-6 w-6" />
                <div>
                  <p className="font-medium">Not quite there yet</p>
                  <p className="text-sm opacity-80">You need 70% to pass. Keep learning!</p>
                </div>
              </>
            )}
          </div>
        )}

        {questions.map((question, idx) => {
          const userAnswer = answers[question.id];
          const isCorrect = question.type === 'true_false'
            ? userAnswer === String(question.correct_answer)
            : userAnswer === question.correct_answer;

          return (
            <div key={question.id} className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <p className="font-medium mb-3">{question.question}</p>
                  
                  <RadioGroup
                    value={String(userAnswer || '')}
                    onValueChange={(v) => handleAnswer(question.id, v)}
                    disabled={submitted}
                  >
                    {question.type === 'true_false' ? (
                      <div className="space-y-2">
                        {['true', 'false'].map((opt) => (
                          <div
                            key={opt}
                            className={`flex items-center space-x-2 p-3 rounded-lg transition-colors ${
                              submitted
                                ? String(question.correct_answer) === opt
                                  ? 'bg-primary/10 border border-primary'
                                  : userAnswer === opt && !isCorrect
                                  ? 'bg-destructive/10 border border-destructive'
                                  : 'bg-secondary/50'
                                : 'bg-secondary/50 hover:bg-secondary'
                            }`}
                          >
                            <RadioGroupItem value={opt} id={`${question.id}-${opt}`} />
                            <Label htmlFor={`${question.id}-${opt}`} className="flex-1 cursor-pointer capitalize">
                              {opt}
                            </Label>
                            {submitted && String(question.correct_answer) === opt && (
                              <CheckCircle className="h-4 w-4 text-primary" />
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {question.options?.map((opt, optIdx) => (
                          <div
                            key={optIdx}
                            className={`flex items-center space-x-2 p-3 rounded-lg transition-colors ${
                              submitted
                                ? question.correct_answer === opt
                                  ? 'bg-primary/10 border border-primary'
                                  : userAnswer === opt && !isCorrect
                                  ? 'bg-destructive/10 border border-destructive'
                                  : 'bg-secondary/50'
                                : 'bg-secondary/50 hover:bg-secondary'
                            }`}
                          >
                            <RadioGroupItem value={opt} id={`${question.id}-${optIdx}`} />
                            <Label htmlFor={`${question.id}-${optIdx}`} className="flex-1 cursor-pointer">
                              {opt}
                            </Label>
                            {submitted && question.correct_answer === opt && (
                              <CheckCircle className="h-4 w-4 text-primary" />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </RadioGroup>
                </div>
              </div>
            </div>
          );
        })}

        {!submitted && (
          <Button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="w-full"
          >
            Submit Answers
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default QuizSection;
