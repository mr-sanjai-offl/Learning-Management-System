import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
<<<<<<< HEAD
import { Loader2, BookOpen, CheckCircle } from 'lucide-react';
import ProgressTimeline from '@/components/student/ProgressTimeline';
import MultiVideoPlayer from '@/components/student/MultiVideoPlayer';
import QuizSection from '@/components/student/QuizSection';
import ReflectionComment from '@/components/student/ReflectionComment';
import { LearningPath, Module, StudentProgress, QuizQuestion, ModuleVideo } from '@/types/database';
=======
import { Loader2, BookOpen, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import ProgressTimeline from '@/components/student/ProgressTimeline';
import NoSkipVideoPlayer from '@/components/student/NoSkipVideoPlayer';
import QuizSection from '@/components/student/QuizSection';
import ReflectionComment from '@/components/student/ReflectionComment';
import { LearningPath, Module, StudentProgress, QuizQuestion } from '@/types/database';
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747

const StudentLearning = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [currentDay, setCurrentDay] = useState(1);
  const [selectedDay, setSelectedDay] = useState<number>(location.state?.selectedDay || 1);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [moduleProgress, setModuleProgress] = useState<StudentProgress | null>(null);

  // Local state for current module
<<<<<<< HEAD
  const [videosCompleted, setVideosCompleted] = useState<string[]>([]);
  const [allVideosWatched, setAllVideosWatched] = useState(false);
=======
  const [videoCompleted, setVideoCompleted] = useState(false);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  const [quizPassed, setQuizPassed] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [commentSaved, setCommentSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  useEffect(() => {
    if (modules.length > 0) {
      const module = modules.find(m => m.day_number === selectedDay);
      setSelectedModule(module || null);
      
      if (module) {
        const mp = progress.find(p => p.module_id === module.id);
        setModuleProgress(mp || null);
<<<<<<< HEAD
        const completedIds = (mp?.videos_completed as string[]) || [];
        setVideosCompleted(completedIds);
        // Check if all videos are completed
        const moduleVideos = (module.videos as ModuleVideo[]) || [];
        setAllVideosWatched(moduleVideos.length > 0 && moduleVideos.every(v => completedIds.includes(v.id)));
=======
        setVideoCompleted(mp?.video_completed || false);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
        setQuizPassed((mp?.quiz_score || 0) >= 70);
        setQuizScore(mp?.quiz_score || null);
        setCommentSaved(!!mp?.student_comment);
      }
    }
  }, [selectedDay, modules, progress]);

  const fetchData = async () => {
    const { data: assignmentData } = await supabase
      .from('student_path_assignments')
      .select('*')
      .eq('user_id', user?.id)
      .maybeSingle();

    if (!assignmentData) {
      setLoading(false);
      return;
    }

    const startDate = new Date(assignmentData.start_date);
    const today = new Date();
    const diffDays = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    const { data: pathData } = await supabase
      .from('learning_paths')
      .select('*')
      .eq('id', assignmentData.path_id)
      .single();

    if (pathData) {
      setPath(pathData);
      setCurrentDay(Math.min(Math.max(diffDays, 1), pathData.duration_days));
    }

    const { data: modulesData } = await supabase
      .from('modules')
      .select('*')
      .eq('path_id', assignmentData.path_id)
      .order('day_number');

    if (modulesData) {
      const typedModules = modulesData.map((m: any) => ({
        ...m,
        quiz_questions: m.quiz_questions as QuizQuestion[],
<<<<<<< HEAD
        videos: (m.videos as ModuleVideo[]) || [],
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
      }));
      setModules(typedModules);
    }

    const { data: progressData } = await supabase
      .from('student_progress')
      .select('*')
      .eq('user_id', user?.id);

    if (progressData) {
      const typedProgress = progressData.map((p: any) => ({
        ...p,
        quiz_answers: p.quiz_answers as Record<string, string | boolean> | null,
<<<<<<< HEAD
        videos_completed: (p.videos_completed as string[]) || [],
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
      }));
      setProgress(typedProgress);
    }
    setLoading(false);
  };

  const getDayStatus = (dayNum: number) => {
    const module = modules.find(m => m.day_number === dayNum);
    if (!module) return 'locked';
    const mp = progress.find(p => p.module_id === module.id);
    if (mp?.is_completed) return 'completed';
    if (dayNum <= currentDay) return 'current';
    return 'locked';
  };

  const saveProgress = async (updates: Partial<StudentProgress>) => {
    if (!selectedModule || !user) return;

    const existingProgress = progress.find(p => p.module_id === selectedModule.id);

    if (existingProgress) {
      await supabase
        .from('student_progress')
        .update(updates)
        .eq('id', existingProgress.id);
    } else {
      await supabase
        .from('student_progress')
        .insert({
          user_id: user.id,
          module_id: selectedModule.id,
          ...updates,
        });
    }
    fetchData();
  };

<<<<<<< HEAD
  const handleVideoComplete = (videoId: string) => {
    const newCompleted = [...videosCompleted, videoId];
    setVideosCompleted(newCompleted);
    saveProgress({ videos_completed: newCompleted });
    toast.success('Video completed!');
  };

  const handleAllVideosComplete = () => {
    setAllVideosWatched(true);
    saveProgress({ video_completed: true });
    toast.success('All videos completed! Quiz unlocked.');
=======
  const handleVideoComplete = () => {
    setVideoCompleted(true);
    saveProgress({ video_completed: true });
    toast.success('Video completed!');
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  };

  const handleQuizComplete = (score: number, answers: Record<string, string | boolean>) => {
    setQuizScore(score);
    setQuizPassed(score >= 70);
    saveProgress({ quiz_score: score, quiz_answers: answers });
    if (score >= 70) {
      toast.success('Quiz passed!');
    } else {
      toast.error('You need 70% to pass. Try again!');
    }
  };

  const handleCommentSubmit = (comment: string) => {
    setCommentSaved(true);
    saveProgress({ student_comment: comment });
    toast.success('Reflection saved!');
  };

  const handleCompleteModule = async () => {
    await saveProgress({ is_completed: true, completed_at: new Date().toISOString() });
    toast.success('Module completed! Great work!');
    fetchData();
  };

<<<<<<< HEAD
  const canComplete = allVideosWatched && quizPassed && commentSaved;
=======
  const canComplete = videoCompleted && quizPassed && commentSaved;
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!path || modules.length === 0) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No modules available yet.</p>
        </CardContent>
      </Card>
    );
  }

  const days = Array.from({ length: path.duration_days }, (_, i) => ({
    day: i + 1,
    status: getDayStatus(i + 1) as 'completed' | 'current' | 'locked',
    title: modules.find(m => m.day_number === i + 1)?.title || `Day ${i + 1}`,
  }));

  const dayStatus = getDayStatus(selectedDay);
  const isLocked = dayStatus === 'locked';
  const isCompleted = moduleProgress?.is_completed || false;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">{path.title}</h1>
      </div>

      <ProgressTimeline
        days={days}
        onSelectDay={(day) => !isLocked && setSelectedDay(day)}
        currentDay={currentDay}
      />

      {selectedModule && !isLocked ? (
        <div className="space-y-6">
          <Card className="glass border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <span className="text-primary">Day {selectedDay}:</span>
                {selectedModule.title}
                {isCompleted && <CheckCircle className="h-5 w-5 text-primary" />}
              </CardTitle>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
<<<<<<< HEAD
              <MultiVideoPlayer
                videos={(selectedModule.videos as ModuleVideo[]) || []}
                completedVideoIds={videosCompleted}
                onVideoComplete={handleVideoComplete}
                onAllComplete={handleAllVideosComplete}
=======
              <NoSkipVideoPlayer
                videoUrl={selectedModule.video_url}
                onComplete={handleVideoComplete}
                isCompleted={videoCompleted}
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
              />
            </div>
            <div className="space-y-6">
              <QuizSection
                questions={selectedModule.quiz_questions}
                onComplete={handleQuizComplete}
<<<<<<< HEAD
                isUnlocked={allVideosWatched}
=======
                isUnlocked={videoCompleted}
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
                isCompleted={quizPassed}
                previousScore={quizScore || undefined}
              />
              <ReflectionComment
                onSubmit={handleCommentSubmit}
                isUnlocked={quizPassed}
                isCompleted={commentSaved}
                previousComment={moduleProgress?.student_comment || undefined}
              />
            </div>
          </div>

          {!isCompleted && (
            <Button
              onClick={handleCompleteModule}
              disabled={!canComplete}
              size="lg"
              className="w-full glow-primary"
            >
              {canComplete ? (
                <>
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Complete Day {selectedDay}
                </>
              ) : (
                'Complete all sections to finish this day'
              )}
            </Button>
          )}
        </div>
      ) : (
        <Card className="glass border-border/50">
          <CardContent className="py-12 text-center text-muted-foreground">
            {isLocked ? 'This day is not yet unlocked.' : 'Select a day to start learning.'}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StudentLearning;
