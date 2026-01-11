import { useState, useRef, useCallback, useEffect } from 'react';
import ReactPlayer from 'react-player';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, CheckCircle, Play, Maximize, ChevronLeft, ChevronRight, Unlock } from 'lucide-react';
import { ModuleVideo } from '@/types/database';
import { cn } from '@/lib/utils';

interface MultiVideoPlayerProps {
  videos: ModuleVideo[];
  completedVideoIds: string[];
  onVideoComplete: (videoId: string) => void;
  onAllComplete: () => void;
}

const MultiVideoPlayer: React.FC<MultiVideoPlayerProps> = ({
  videos,
  completedVideoIds,
  onVideoComplete,
  onAllComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [maxWatched, setMaxWatched] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentVideo = videos[currentVideoIndex];
  const isCurrentVideoCompleted = completedVideoIds.includes(currentVideo?.id || '');
  const allVideosCompleted = videos.every(v => completedVideoIds.includes(v.id));

  const normalizeSrc = (src: string) => {
    const s = (src || '').toString().trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (s.startsWith('www.')) return `https://${s}`;
    if (s.startsWith('youtu.be/') || s.startsWith('youtube.com/') || s.startsWith('m.youtube.com/')) return `https://${s}`;
    return s;
  };

  const rawSrc = ((currentVideo as any)?.url || (currentVideo as any)?.video_url || (currentVideo as any)?.link || (currentVideo as any)?.videoUrl || '').toString();
  const currentSrc = normalizeSrc(rawSrc);
  const canPlaySrc = typeof (ReactPlayer as any)?.canPlay === 'function' ? (ReactPlayer as any).canPlay(currentSrc) : true;

  // Reset state when switching videos
  useEffect(() => {
    setPlaying(false);
    setProgress(0);
    setDuration(0);
    setMaxWatched(0);
    setReady(false);
    setError(null);
  }, [currentVideoIndex]);

  // Check if all videos are completed
  useEffect(() => {
    if (allVideosCompleted && videos.length > 0) {
      onAllComplete();
    }
  }, [allVideosCompleted, videos.length, onAllComplete]);

  const handleTimeUpdate = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const video = e.currentTarget;
      const currentTime = video.currentTime;

      // Skip prevention for locked videos (do NOT increase maxWatched if user skipped)
      if (currentVideo?.is_locked && currentTime > maxWatched + 2) {
        video.currentTime = maxWatched;
        return;
      }

      if (currentTime > maxWatched) {
        setMaxWatched(currentTime);
      }

      setProgress(currentTime);
    },
    [maxWatched, currentVideo?.is_locked]
  );

  const handleSeeking = useCallback(
    (e: React.SyntheticEvent<HTMLVideoElement>) => {
      if (!currentVideo?.is_locked) return;

      const video = e.currentTarget;
      if (video.currentTime > maxWatched + 1) {
        video.currentTime = maxWatched;
      }
    },
    [maxWatched, currentVideo?.is_locked]
  );

  const handleEnded = () => {
    if (!isCurrentVideoCompleted) {
      onVideoComplete(currentVideo.id);
    }
    
    // Auto-advance to next video if available
    if (currentVideoIndex < videos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
    }
  };

  const handleReady = () => {
    setReady(true);
  };

  const handleDurationChange = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    setDuration(e.currentTarget.duration);
  };

  const handleError = (e: any) => {
    console.error('[MultiVideoPlayer] failed to load video', { src: currentSrc, event: e });
    setError('Unable to load this video. Please check the video link.');
    setReady(true);
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      container.requestFullscreen();
    }
  };

  const goToPrevious = () => {
    if (currentVideoIndex > 0) {
      setCurrentVideoIndex(currentVideoIndex - 1);
    }
  };

  const goToNext = () => {
    if (currentVideoIndex < videos.length - 1) {
      setCurrentVideoIndex(currentVideoIndex + 1);
    }
  };

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;
  const maxWatchedPercent = duration > 0 ? (maxWatched / duration) * 100 : 0;

  const formatTime = (seconds: number) => {
    if (!seconds || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentVideo) {
    return (
      <Card className="glass border-border/50">
        <CardContent className="py-12 text-center text-muted-foreground">
          No videos available
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass border-border/50 overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {allVideosCompleted ? (
              <CheckCircle className="h-5 w-5 text-primary" />
            ) : currentVideo.is_locked ? (
              <Lock className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Unlock className="h-5 w-5 text-primary" />
            )}
            Video Lessons
          </CardTitle>
          <span className="text-sm text-muted-foreground">
            {completedVideoIds.length} / {videos.length} completed
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Video Slider/Carousel */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={goToPrevious}
            disabled={currentVideoIndex === 0}
            className="shrink-0"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          
          <div className="flex-1 flex gap-2 overflow-x-auto py-2 px-1">
            {videos.map((video, index) => {
              const isCompleted = completedVideoIds.includes(video.id);
              const isActive = index === currentVideoIndex;
              
              return (
                <button
                  key={video.id}
                  onClick={() => setCurrentVideoIndex(index)}
                  className={cn(
                    "shrink-0 px-3 py-2 rounded-lg border transition-all text-sm flex items-center gap-2",
                    isActive 
                      ? "border-primary bg-primary/10 text-primary" 
                      : "border-border/50 hover:border-primary/50",
                    isCompleted && "bg-primary/5"
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4 text-primary" />
                  ) : video.is_locked ? (
                    <Lock className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  <span className="truncate max-w-[100px]">{video.title}</span>
                </button>
              );
            })}
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={goToNext}
            disabled={currentVideoIndex === videos.length - 1}
            className="shrink-0"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Current Video Title */}
        <div className="flex items-center justify-between">
          <h3 className="font-medium">{currentVideo.title}</h3>
          <div className="flex items-center gap-2 text-sm">
            {currentVideo.is_locked ? (
              <span className="flex items-center gap-1 text-amber-500">
                <Lock className="h-3 w-3" />
                Skip Prevention Enabled
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground">
                <Unlock className="h-3 w-3" />
                Free Playback
              </span>
            )}
          </div>
        </div>

        {/* Video Player */}
        <div ref={containerRef} className="relative aspect-video bg-secondary rounded-lg overflow-hidden group">
          {currentSrc ? (
            <ReactPlayer
              key={currentVideo.id}
              ref={videoRef}
              src={currentSrc}
              controls
              preload="metadata"
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={(e) => {
                handleReady();
                setDuration(e.currentTarget.duration);
              }}
              onDurationChange={handleDurationChange}
              onEnded={handleEnded}
              onSeeking={handleSeeking}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onCanPlay={handleReady}
              onReady={handleReady}
              onError={handleError}
              style={{ width: '100%', height: '100%' }}
            />
          ) : null}

          {/* Loading state */}
          {!ready && !error && !!currentSrc && (
            <div className="absolute inset-0 flex items-center justify-center bg-secondary pointer-events-none">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          )}

          {/* Error / missing source */}
          {(!!error || !currentSrc) && (
            <div className="absolute inset-0 flex items-center justify-center bg-secondary/90 p-4 text-center">
              <p className="text-sm text-muted-foreground">
                {error || 'Video link is missing for this lesson. Please update the module video URL in admin.'}
              </p>
            </div>
          )}

          {/* Fullscreen button */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <Button
              variant="secondary"
              size="icon"
              onClick={toggleFullscreen}
              className="h-8 w-8 bg-background/60 hover:bg-background/80 border-0"
            >
              <Maximize className="h-4 w-4 text-foreground" />
            </Button>
          </div>
        </div>

        {/* Progress indicator for locked videos */}
        {currentVideo.is_locked && (
          <div className="space-y-2">
            <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="absolute h-full bg-primary/30 rounded-full"
                style={{ width: `${maxWatchedPercent}%` }}
              />
              <div
                className="absolute h-full bg-primary rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Progress: {formatTime(progress)}</span>
              <span>Max watched: {formatTime(maxWatched)} / {formatTime(duration)}</span>
            </div>
          </div>
        )}

        {currentVideo.is_locked && !isCurrentVideoCompleted && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">
            <Lock className="h-4 w-4" />
            <span>Watch the complete video to unlock the quiz (skip prevention active)</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MultiVideoPlayer;
