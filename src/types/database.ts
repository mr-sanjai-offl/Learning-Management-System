export type AppRole = 'admin' | 'student';
export type QuestionType = 'multiple_choice' | 'true_false';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string | null;
  duration_days: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[];
  correct_answer: string | boolean;
}

<<<<<<< HEAD
export interface ModuleVideo {
  id: string;
  url: string;
  title: string;
  is_locked: boolean;
}

=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
export interface Module {
  id: string;
  path_id: string;
  day_number: number;
  title: string;
  video_url: string;
<<<<<<< HEAD
  videos: ModuleVideo[];
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  quiz_questions: QuizQuestion[];
  created_at: string;
  updated_at: string;
}

export interface StudentPathAssignment {
  id: string;
  user_id: string;
  path_id: string;
  start_date: string;
  created_at: string;
}

export interface StudentProgress {
  id: string;
  user_id: string;
  module_id: string;
  video_completed: boolean;
<<<<<<< HEAD
  videos_completed: string[];
=======
>>>>>>> f3dc1122752d062dbf53a8d3b8af54853a0fd747
  quiz_score: number | null;
  quiz_answers: Record<string, string | boolean> | null;
  student_comment: string | null;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// Extended types with relations
export interface StudentPathAssignmentWithDetails extends StudentPathAssignment {
  profiles?: Profile;
  learning_paths?: LearningPath;
}

export interface StudentProgressWithDetails extends StudentProgress {
  profiles?: Profile;
  modules?: Module & { learning_paths?: LearningPath };
}

export interface ModuleWithProgress extends Module {
  student_progress?: StudentProgress[];
}
