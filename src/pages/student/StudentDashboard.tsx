import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, BookOpen, CheckCircle, Calendar, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProgressTimeline from '@/components/student/ProgressTimeline';
import { LearningPath, Module, StudentProgress, QuizQuestion } from '@/types/database';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<any>(null);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [currentDay, setCurrentDay] = useState(1);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    // Fetch assignment
    const { data: assignmentData } = await supabase
      .from('student_path_assignments')
      .select('*')
      .eq('user_id', user?.id)
      .maybeSingle();

    if (!assignmentData) {
      setLoading(false);
      return;
    }

    setAssignment(assignmentData);

    // Calculate current day based on start date
    const startDate = new Date(assignmentData.start_date);
    const today = new Date();
    const diffTime = today.getTime() - startDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Fetch path
    const { data: pathData } = await supabase
      .from('learning_paths')
      .select('*')
      .eq('id', assignmentData.path_id)
      .single();

    if (pathData) {
      setPath(pathData);
      setCurrentDay(Math.min(Math.max(diffDays, 1), pathData.duration_days));
    }

    // Fetch modules
    const { data: modulesData } = await supabase
      .from('modules')
      .select('*')
      .eq('path_id', assignmentData.path_id)
      .order('day_number');

    if (modulesData) {
      const typedModules = modulesData.map((m: any) => ({
        ...m,
        quiz_questions: m.quiz_questions as QuizQuestion[],
      }));
      setModules(typedModules);
    }

    // Fetch progress
    const { data: progressData } = await supabase
      .from('student_progress')
      .select('*')
      .eq('user_id', user?.id);

    if (progressData) {
      const typedProgress = progressData.map((p: any) => ({
        ...p,
        quiz_answers: p.quiz_answers as Record<string, string | boolean> | null,
      }));
      setProgress(typedProgress);
    }

    setLoading(false);
  };

  const getDayStatus = (dayNum: number) => {
    const module = modules.find(m => m.day_number === dayNum);
    if (!module) return 'locked';
    
    const moduleProgress = progress.find(p => p.module_id === module.id);
    if (moduleProgress?.is_completed) return 'completed';
    if (dayNum <= currentDay) return 'current';
    return 'locked';
  };

  const completedCount = progress.filter(p => p.is_completed).length;
  const totalDays = path?.duration_days || 0;

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!assignment || !path) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-3xl font-bold">Welcome!</h1>
        <Card className="glass border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No learning path assigned yet. Contact your admin to get started.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const days = Array.from({ length: totalDays }, (_, i) => ({
    day: i + 1,
    status: getDayStatus(i + 1) as 'completed' | 'current' | 'locked',
    title: modules.find(m => m.day_number === i + 1)?.title || `Day ${i + 1}`,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold">Welcome Back!</h1>
        <p className="text-muted-foreground">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Current Day</CardDescription>
            <CardTitle className="text-3xl">Day {currentDay}</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar className="h-8 w-8 text-accent/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-3xl">{completedCount}/{totalDays}</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckCircle className="h-8 w-8 text-primary/50" />
          </CardContent>
        </Card>
        <Card className="glass border-border/50">
          <CardHeader className="pb-2">
            <CardDescription>Progress</CardDescription>
            <CardTitle className="text-3xl">{Math.round((completedCount / totalDays) * 100)}%</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${(completedCount / totalDays) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Path */}
      <Card className="glass border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline" className="mb-2">Current Path</Badge>
              <CardTitle>{path.title}</CardTitle>
              <CardDescription>{path.description}</CardDescription>
            </div>
            <Button onClick={() => navigate('/student/learning')}>
              Continue Learning
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ProgressTimeline
            days={days}
            onSelectDay={(day) => navigate('/student/learning', { state: { selectedDay: day } })}
            currentDay={currentDay}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentDashboard;
