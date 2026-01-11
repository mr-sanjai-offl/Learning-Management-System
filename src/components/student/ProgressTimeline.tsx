import { CheckCircle, Lock, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DayItem {
  day: number;
  status: 'completed' | 'current' | 'locked';
  title: string;
}

interface ProgressTimelineProps {
  days: DayItem[];
  onSelectDay: (day: number) => void;
  currentDay: number;
}

const ProgressTimeline: React.FC<ProgressTimelineProps> = ({
  days,
  onSelectDay,
  currentDay,
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Your Progress</h3>
      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
        {days.map((day) => (
          <button
            key={day.day}
            onClick={() => day.status !== 'locked' && onSelectDay(day.day)}
            disabled={day.status === 'locked'}
            className={cn(
              'aspect-square rounded-lg flex flex-col items-center justify-center gap-1 transition-all border',
              day.status === 'completed' && 'bg-primary/20 border-primary text-primary hover:bg-primary/30',
              day.status === 'current' && 'bg-accent/20 border-accent text-accent glow-accent hover:bg-accent/30',
              day.status === 'locked' && 'bg-secondary/50 border-border text-muted-foreground cursor-not-allowed opacity-50'
            )}
            title={day.title}
          >
            <span className="text-lg font-bold">{day.day}</span>
            {day.status === 'completed' && <CheckCircle className="h-4 w-4" />}
            {day.status === 'current' && <PlayCircle className="h-4 w-4" />}
            {day.status === 'locked' && <Lock className="h-3 w-3" />}
          </button>
        ))}
      </div>
      
      {/* Legend */}
      <div className="flex items-center gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-primary" />
          <span>Completed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-accent" />
          <span>Current</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-muted" />
          <span>Locked</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressTimeline;
