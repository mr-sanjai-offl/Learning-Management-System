import { useState, useRef, useCallback } from 'react';
import ReactPlayer from 'react-player';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, CheckCircle, Play, Pause, Maximize, Volume2, VolumeX } from 'lucide-react';

interface NoSkipVideoPlayerProps {
  videoUrl: string;
  onComplete: () => void;
  isCompleted: boolean;
}

const NoSkipVideoPlayer: React.FC<NoSkipVideoPlayerProps> = ({
  videoUrl,
  onComplete,
  isCompleted,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [maxWatched, setMaxWatched] = useState(0);
  const [videoEnded, setVideoEnded] = useState(isCompleted);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);

  const handleTimeUpdate = useCallback((e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    const currentTime = video.currentTime;
    
    // Update max watched time
    if (currentTime > maxWatched) {
      setMaxWatched(currentTime);
    }

    // If user tries to skip ahead, revert to max watched position
    if (currentTime > maxWatched + 2) {
      video.currentTime = maxWatched;
      return;
    }

    setProgress(currentTime);
  }, [maxWatched]);

  const handleSeeking = useCallback((e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    // Only allow seeking backwards or to already watched portions
    if (video.currentTime > maxWatched + 1) {
      video.currentTime = maxWatched;
    }
  }, [maxWatched]);

  const handleEnded = () => {
    setVideoEnded(true);
    onComplete();
  };

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    setDuration(e.currentTarget.duration);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (video) {
      if (playing) {
        video.pause();
      } else {
        video.play();
      }
      setPlaying(!playing);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    const newVolume = parseFloat(e.target.value);
    if (video) {
      video.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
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

  const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;
  const maxWatchedPercent = duration > 0 ? (maxWatched / duration) * 100 : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="glass border-border/50 overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            {videoEnded ? (
              <CheckCircle className="h-5 w-5 text-primary" />
            ) : (
              <Play className="h-5 w-5 text-primary" />
            )}
            Video Lesson
          </CardTitle>
          {videoEnded && (
            <span className="text-sm text-primary">Completed</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div ref={containerRef} className="relative aspect-video bg-secondary rounded-lg overflow-hidden group">
          <ReactPlayer
            ref={videoRef}
            src={videoUrl}
            width="100%"
            height="100%"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            onSeeking={handleSeeking}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            controls={false}
            playsInline
          />
          
          {/* Custom overlay for play/pause */}
          <div
            className="absolute inset-0 flex items-center justify-center cursor-pointer bg-transparent hover:bg-black/10 transition-colors"
            onClick={togglePlay}
          >
            {!playing && (
              <div className="p-4 rounded-full bg-primary/90 text-primary-foreground">
                <Play className="h-8 w-8" fill="currentColor" />
              </div>
            )}
          </div>

          {/* Fullscreen button overlay */}
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="secondary"
              size="icon"
              onClick={toggleFullscreen}
              className="h-8 w-8 bg-black/50 hover:bg-black/70 border-0"
            >
              <Maximize className="h-4 w-4 text-white" />
            </Button>
          </div>
        </div>

        {/* Custom Progress Bar */}
        <div className="space-y-2">
          <div className="relative h-2 bg-secondary rounded-full overflow-hidden">
            {/* Max watched indicator */}
            <div
              className="absolute h-full bg-primary/30 rounded-full"
              style={{ width: `${maxWatchedPercent}%` }}
            />
            {/* Current position */}
            <div
              className="absolute h-full bg-primary rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{formatTime(progress)}</span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={togglePlay}
              >
                {playing ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMute}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 accent-primary"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {!videoEnded && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">
            <Lock className="h-4 w-4" />
            <span>Watch the complete video to unlock the quiz</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NoSkipVideoPlayer;
