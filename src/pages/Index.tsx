import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, Loader2 } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();

  useEffect(() => {
    if (user && role) {
      if (role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    }
  }, [user, role, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 text-center max-w-2xl animate-fade-in">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="p-4 rounded-2xl bg-primary/10 glow-primary">
            <GraduationCap className="h-12 w-12 text-primary" />
          </div>
        </div>
        
        <h1 className="text-5xl font-bold mb-4 text-gradient-primary">
          Daily Progress Tracker
        </h1>
        
        <p className="text-xl text-muted-foreground mb-8">
          Master new skills through structured daily learning paths. 
          Complete video lessons, pass quizzes, and track your progress.
        </p>

        <Button
          size="lg"
          onClick={() => navigate('/auth')}
          className="glow-primary text-lg px-8 py-6"
        >
          Get Started
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default Index;
