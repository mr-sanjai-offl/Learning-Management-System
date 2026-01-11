import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
<<<<<<< HEAD
import { Plus, BookOpen, Loader2, Trash2, Video, HelpCircle, Pencil } from 'lucide-react';
import { LearningPath, Module, QuizQuestion, QuestionType, ModuleVideo } from '@/types/database';
import VideoManager, { isValidVideoUrl } from '@/components/admin/VideoManager';
=======
import { Plus, BookOpen, Loader2, Trash2, Video, HelpCircle } from 'lucide-react';
import { LearningPath, Module, QuizQuestion, QuestionType } from '@/types/database';
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747

const AdminPaths = () => {
  const { user } = useAuth();
  const [paths, setPaths] = useState<(LearningPath & { modules?: Module[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
<<<<<<< HEAD
  const [editModuleDialogOpen, setEditModuleDialogOpen] = useState(false);
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
=======
  const [selectedPathId, setSelectedPathId] = useState<string | null>(null);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  
  // New path form
  const [pathTitle, setPathTitle] = useState('');
  const [pathDescription, setPathDescription] = useState('');
  const [pathDuration, setPathDuration] = useState('10');
  
  // New module form
  const [moduleTitle, setModuleTitle] = useState('');
  const [moduleDayNumber, setModuleDayNumber] = useState('1');
<<<<<<< HEAD
  const [moduleVideos, setModuleVideos] = useState<ModuleVideo[]>([]);
=======
  const [moduleVideoUrl, setModuleVideoUrl] = useState('');
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const fetchPaths = async () => {
    const { data: pathsData, error: pathsError } = await supabase
      .from('learning_paths')
      .select('*')
      .order('created_at', { ascending: false });

    if (pathsError) {
<<<<<<< HEAD
      if (import.meta.env.DEV) {
        console.error('Error fetching paths:', pathsError);
      }
=======
      console.error('Error fetching paths:', pathsError);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
      toast.error('Failed to load learning paths');
      setLoading(false);
      return;
    }

    const { data: modulesData } = await supabase
      .from('modules')
      .select('*');

    const combined = (pathsData || []).map((path: any) => ({
      ...path,
      modules: (modulesData || [])
        .filter((m: any) => m.path_id === path.id)
        .map((m: any) => ({ ...m, quiz_questions: m.quiz_questions as QuizQuestion[] })),
    }));

    setPaths(combined);
    setLoading(false);
  };

  useEffect(() => {
    fetchPaths();
  }, []);

  const handleCreatePath = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);

    const { error } = await supabase
      .from('learning_paths')
      .insert({
        title: pathTitle,
        description: pathDescription || null,
        duration_days: parseInt(pathDuration),
        created_by: user?.id,
      });

    if (error) {
      toast.error('Failed to create learning path');
<<<<<<< HEAD
      if (import.meta.env.DEV) {
        console.error(error);
      }
=======
      console.error(error);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
    } else {
      toast.success('Learning path created!');
      setDialogOpen(false);
      setPathTitle('');
      setPathDescription('');
      setPathDuration('10');
      fetchPaths();
    }
    setIsCreating(false);
  };

  const addEmptyQuestion = () => {
    if (quizQuestions.length >= 10) {
      toast.error('Maximum 10 questions per module');
      return;
    }
    setQuizQuestions([
      ...quizQuestions,
      {
        id: crypto.randomUUID(),
        type: 'multiple_choice',
        question: '',
        options: ['', '', '', ''],
        correct_answer: '',
      },
    ]);
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...quizQuestions];
    if (field === 'type') {
      updated[index] = {
        ...updated[index],
        type: value as QuestionType,
        options: value === 'true_false' ? ['True', 'False'] : ['', '', '', ''],
        correct_answer: '',
      };
    } else if (field.startsWith('option_')) {
      const optIndex = parseInt(field.split('_')[1]);
      const newOptions = [...(updated[index].options || [])];
      newOptions[optIndex] = value;
      updated[index] = { ...updated[index], options: newOptions };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setQuizQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuizQuestions(quizQuestions.filter((_, i) => i !== index));
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPathId) return;

<<<<<<< HEAD
    // Validate videos
    if (moduleVideos.length === 0) {
      toast.error('At least one video is required');
      return;
    }

    const invalidVideos = moduleVideos.filter(v => !v.url.trim() || !v.title.trim());
    if (invalidVideos.length > 0) {
      toast.error('All videos must have a title and URL');
      return;
    }

    // Validate video URLs are safe (http/https only)
    const unsafeUrls = moduleVideos.filter(v => !isValidVideoUrl(v.url));
    if (unsafeUrls.length > 0) {
      toast.error('Video URLs must use http:// or https:// protocol');
      return;
    }

=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
    // Validate questions only if there are any
    if (quizQuestions.length > 0) {
      const invalidQuestions = quizQuestions.filter(q => !q.correct_answer || !q.question.trim());
      if (invalidQuestions.length > 0) {
        toast.error('All questions must have text and a correct answer selected');
        return;
      }
    }

    setIsCreating(true);

    const { error } = await supabase
      .from('modules')
      .insert([{
        path_id: selectedPathId,
        title: moduleTitle,
        day_number: parseInt(moduleDayNumber),
<<<<<<< HEAD
        video_url: moduleVideos[0]?.url || '',
        videos: moduleVideos as any,
=======
        video_url: moduleVideoUrl,
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
        quiz_questions: quizQuestions as any,
      }]);

    if (error) {
      if (error.code === '23505') {
        toast.error('A module for this day already exists');
      } else {
        toast.error('Failed to create module');
<<<<<<< HEAD
        if (import.meta.env.DEV) {
          console.error(error);
        }
=======
        console.error(error);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
      }
    } else {
      toast.success('Module created!');
      setModuleDialogOpen(false);
      resetModuleForm();
      fetchPaths();
    }
    setIsCreating(false);
  };

  const resetModuleForm = () => {
    setModuleTitle('');
    setModuleDayNumber('1');
<<<<<<< HEAD
    setModuleVideos([]);
    setQuizQuestions([]);
    setSelectedPathId(null);
    setEditingModule(null);
  };

  const openEditModule = (module: Module) => {
    setEditingModule(module);
    setModuleTitle(module.title);
    setModuleDayNumber(String(module.day_number));
    setModuleVideos((module.videos as ModuleVideo[]) || []);
    setQuizQuestions((module.quiz_questions as QuizQuestion[]) || []);
    setEditModuleDialogOpen(true);
  };

  const handleUpdateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModule) return;

    // Validate videos
    if (moduleVideos.length === 0) {
      toast.error('At least one video is required');
      return;
    }

    const invalidVideos = moduleVideos.filter(v => !v.url.trim() || !v.title.trim());
    if (invalidVideos.length > 0) {
      toast.error('All videos must have a title and URL');
      return;
    }

    const unsafeUrls = moduleVideos.filter(v => !isValidVideoUrl(v.url));
    if (unsafeUrls.length > 0) {
      toast.error('Video URLs must use http:// or https:// protocol');
      return;
    }

    if (quizQuestions.length > 0) {
      const invalidQuestions = quizQuestions.filter(q => !q.correct_answer || !q.question.trim());
      if (invalidQuestions.length > 0) {
        toast.error('All questions must have text and a correct answer selected');
        return;
      }
    }

    setIsCreating(true);

    const { error } = await supabase
      .from('modules')
      .update({
        title: moduleTitle,
        day_number: parseInt(moduleDayNumber),
        video_url: moduleVideos[0]?.url || '',
        videos: moduleVideos as any,
        quiz_questions: quizQuestions as any,
      })
      .eq('id', editingModule.id);

    if (error) {
      toast.error('Failed to update module');
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } else {
      toast.success('Module updated!');
      setEditModuleDialogOpen(false);
      resetModuleForm();
      fetchPaths();
    }
    setIsCreating(false);
  };

  const deleteModule = async (moduleId: string) => {
    if (!confirm('Are you sure you want to delete this module?')) return;

    const { error } = await supabase
      .from('modules')
      .delete()
      .eq('id', moduleId);

    if (error) {
      toast.error('Failed to delete module');
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } else {
      toast.success('Module deleted');
      fetchPaths();
    }
=======
    setModuleVideoUrl('');
    setQuizQuestions([]);
    setSelectedPathId(null);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  };

  const deletePath = async (pathId: string) => {
    if (!confirm('Are you sure? This will delete all modules and student progress.')) return;

    const { error } = await supabase
      .from('learning_paths')
      .delete()
      .eq('id', pathId);

    if (error) {
      toast.error('Failed to delete path');
<<<<<<< HEAD
      if (import.meta.env.DEV) {
        console.error(error);
      }
=======
      console.error(error);
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
    } else {
      toast.success('Path deleted');
      fetchPaths();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Learning Paths</h1>
          <p className="text-muted-foreground">Create and manage learning paths with modules</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="glow-primary">
              <Plus className="mr-2 h-4 w-4" />
              Create Path
            </Button>
          </DialogTrigger>
          <DialogContent className="glass">
            <DialogHeader>
              <DialogTitle>Create Learning Path</DialogTitle>
              <DialogDescription>
                Create a new structured learning path
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreatePath} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Path Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., 10-Day React Mastery"
                  value={pathTitle}
                  onChange={(e) => setPathTitle(e.target.value)}
                  required
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="What will students learn?"
                  value={pathDescription}
                  onChange={(e) => setPathDescription(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (days)</Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  max="365"
                  value={pathDuration}
                  onChange={(e) => setPathDuration(e.target.value)}
                  required
                  className="bg-secondary/50"
                />
              </div>
              <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Path'
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Paths Grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : paths.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No learning paths yet. Create your first path above.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paths.map((path) => (
            <Card key={path.id} className="glass border-border/50 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{path.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {path.duration_days} days
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {path.modules?.length || 0} / {path.duration_days} modules
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {path.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {path.description}
                  </p>
                )}
                
                {/* Module List */}
                <div className="space-y-2">
                  {path.modules?.slice(0, 3).map((module) => (
<<<<<<< HEAD
                    <div key={module.id} className="flex items-center justify-between gap-2 text-sm group">
                      <div className="flex items-center gap-2 min-w-0">
                        <Video className="h-3 w-3 text-primary shrink-0" />
                        <span className="text-muted-foreground shrink-0">Day {module.day_number}:</span>
                        <span className="truncate">{module.title}</span>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => openEditModule(module)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => deleteModule(module.id)}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
=======
                    <div key={module.id} className="flex items-center gap-2 text-sm">
                      <Video className="h-3 w-3 text-primary" />
                      <span className="text-muted-foreground">Day {module.day_number}:</span>
                      <span className="truncate">{module.title}</span>
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
                    </div>
                  ))}
                  {path.modules && path.modules.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{path.modules.length - 3} more modules
                    </p>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Dialog open={moduleDialogOpen && selectedPathId === path.id} onOpenChange={(open) => {
                    setModuleDialogOpen(open);
                    if (!open) resetModuleForm();
                  }}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelectedPathId(path.id)}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Add Module
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="glass max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Add Module to {path.title}</DialogTitle>
                        <DialogDescription>
                          Create a daily module with video. Quiz is optional.
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleCreateModule} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Day Number</Label>
                            <Input
                              type="number"
                              min="1"
                              max={path.duration_days}
                              value={moduleDayNumber}
                              onChange={(e) => setModuleDayNumber(e.target.value)}
                              required
                              className="bg-secondary/50"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Module Title</Label>
                            <Input
                              placeholder="e.g., Introduction to Hooks"
                              value={moduleTitle}
                              onChange={(e) => setModuleTitle(e.target.value)}
                              required
                              className="bg-secondary/50"
                            />
                          </div>
                        </div>
                        
<<<<<<< HEAD
                        <VideoManager
                          videos={moduleVideos}
                          onChange={setModuleVideos}
                        />
=======
                        <div className="space-y-2">
                          <Label>YouTube Video URL</Label>
                          <Input
                            placeholder="https://www.youtube.com/watch?v=..."
                            value={moduleVideoUrl}
                            onChange={(e) => setModuleVideoUrl(e.target.value)}
                            required
                            className="bg-secondary/50"
                          />
                        </div>
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747

                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-2">
                              <HelpCircle className="h-4 w-4" />
                              Quiz Questions (Optional - {quizQuestions.length}/10)
                            </Label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={addEmptyQuestion}
                              disabled={quizQuestions.length >= 10}
                            >
                              <Plus className="mr-1 h-3 w-3" />
                              Add Question
                            </Button>
                          </div>

                          {quizQuestions.map((q, idx) => (
                            <Card key={q.id} className="bg-secondary/30 border-border/50">
                              <CardContent className="p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-medium">Question {idx + 1}</span>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeQuestion(idx)}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </div>
                                
                                <Select
                                  value={q.type}
                                  onValueChange={(v) => updateQuestion(idx, 'type', v)}
                                >
                                  <SelectTrigger className="bg-secondary/50">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                                    <SelectItem value="true_false">True/False</SelectItem>
                                  </SelectContent>
                                </Select>

                                <Input
                                  placeholder="Enter your question"
                                  value={q.question}
                                  onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                                  required
                                  className="bg-secondary/50"
                                />

                                {q.type === 'multiple_choice' ? (
                                  <div className="grid grid-cols-2 gap-2">
                                    {[0, 1, 2, 3].map((optIdx) => (
                                      <Input
                                        key={optIdx}
                                        placeholder={`Option ${optIdx + 1}`}
                                        value={q.options?.[optIdx] || ''}
                                        onChange={(e) => updateQuestion(idx, `option_${optIdx}`, e.target.value)}
                                        required
                                        className="bg-secondary/50"
                                      />
                                    ))}
                                  </div>
                                ) : null}

                                <Select
                                  value={String(q.correct_answer)}
                                  onValueChange={(v) => updateQuestion(idx, 'correct_answer', q.type === 'true_false' ? v === 'true' : v)}
                                >
                                  <SelectTrigger className="bg-secondary/50">
                                    <SelectValue placeholder="Select correct answer" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {q.type === 'true_false' ? (
                                      <>
                                        <SelectItem value="true">True</SelectItem>
                                        <SelectItem value="false">False</SelectItem>
                                      </>
                                    ) : (
                                      q.options?.filter(o => o).map((opt, i) => (
                                        <SelectItem key={i} value={opt}>{opt}</SelectItem>
                                      ))
                                    )}
                                  </SelectContent>
                                </Select>
                              </CardContent>
                            </Card>
                          ))}

                          {quizQuestions.length === 0 && (
                            <div className="text-center py-4 text-muted-foreground border border-dashed border-border rounded-lg">
                              No quiz questions added. You can create a module without a quiz.
                            </div>
                          )}
                        </div>

                        <Button type="submit" className="w-full" disabled={isCreating}>
                          {isCreating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Creating...
                            </>
                          ) : (
                            'Create Module'
                          )}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deletePath(path.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
<<<<<<< HEAD

      {/* Edit Module Dialog */}
      <Dialog open={editModuleDialogOpen} onOpenChange={(open) => {
        setEditModuleDialogOpen(open);
        if (!open) resetModuleForm();
      }}>
        <DialogContent className="glass max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Module</DialogTitle>
            <DialogDescription>
              Update module details, videos, and quiz questions
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateModule} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Day Number</Label>
                <Input
                  type="number"
                  min="1"
                  value={moduleDayNumber}
                  onChange={(e) => setModuleDayNumber(e.target.value)}
                  required
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Module Title</Label>
                <Input
                  placeholder="e.g., Introduction to Hooks"
                  value={moduleTitle}
                  onChange={(e) => setModuleTitle(e.target.value)}
                  required
                  className="bg-secondary/50"
                />
              </div>
            </div>
            
            <VideoManager
              videos={moduleVideos}
              onChange={setModuleVideos}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4" />
                  Quiz Questions ({quizQuestions.length}/10)
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addEmptyQuestion}
                  disabled={quizQuestions.length >= 10}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add Question
                </Button>
              </div>

              {quizQuestions.map((q, idx) => (
                <Card key={q.id} className="bg-secondary/30 border-border/50">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Question {idx + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeQuestion(idx)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    
                    <Select
                      value={q.type}
                      onValueChange={(v) => updateQuestion(idx, 'type', v)}
                    >
                      <SelectTrigger className="bg-secondary/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                        <SelectItem value="true_false">True/False</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      placeholder="Enter your question"
                      value={q.question}
                      onChange={(e) => updateQuestion(idx, 'question', e.target.value)}
                      required
                      className="bg-secondary/50"
                    />

                    {q.type === 'multiple_choice' ? (
                      <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((optIdx) => (
                          <Input
                            key={optIdx}
                            placeholder={`Option ${optIdx + 1}`}
                            value={q.options?.[optIdx] || ''}
                            onChange={(e) => updateQuestion(idx, `option_${optIdx}`, e.target.value)}
                            required
                            className="bg-secondary/50"
                          />
                        ))}
                      </div>
                    ) : null}

                    <Select
                      value={String(q.correct_answer)}
                      onValueChange={(v) => updateQuestion(idx, 'correct_answer', q.type === 'true_false' ? v === 'true' : v)}
                    >
                      <SelectTrigger className="bg-secondary/50">
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        {q.type === 'true_false' ? (
                          <>
                            <SelectItem value="true">True</SelectItem>
                            <SelectItem value="false">False</SelectItem>
                          </>
                        ) : (
                          q.options?.filter(o => o).map((opt, i) => (
                            <SelectItem key={i} value={opt}>{opt}</SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </CardContent>
                </Card>
              ))}

              {quizQuestions.length === 0 && (
                <div className="text-center py-4 text-muted-foreground border border-dashed border-border rounded-lg">
                  No quiz questions added.
                </div>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isCreating}>
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Module'
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
    </div>
  );
};

export default AdminPaths;
