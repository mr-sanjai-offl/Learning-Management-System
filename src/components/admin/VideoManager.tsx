import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, GripVertical, Lock, Unlock, Video, AlertCircle } from 'lucide-react';
import { ModuleVideo } from '@/types/database';
import { cn } from '@/lib/utils';

// Validate that video URL uses safe protocols (http/https)
export const isValidVideoUrl = (url: string): boolean => {
  if (!url.trim()) return false;
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

interface VideoManagerProps {
  videos: ModuleVideo[];
  onChange: (videos: ModuleVideo[]) => void;
}

const VideoManager: React.FC<VideoManagerProps> = ({ videos, onChange }) => {
  const addVideo = () => {
    const newVideo: ModuleVideo = {
      id: crypto.randomUUID(),
      url: '',
      title: `Video ${videos.length + 1}`,
      is_locked: true,
    };
    onChange([...videos, newVideo]);
  };

  const updateVideo = (index: number, field: keyof ModuleVideo, value: string | boolean) => {
    const updated = [...videos];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const removeVideo = (index: number) => {
    onChange(videos.filter((_, i) => i !== index));
  };

  const moveVideo = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= videos.length) return;
    const updated = [...videos];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <Video className="h-4 w-4" />
          Videos ({videos.length})
        </Label>
        <Button type="button" variant="outline" size="sm" onClick={addVideo}>
          <Plus className="mr-1 h-3 w-3" />
          Add Video
        </Button>
      </div>

      {videos.length === 0 ? (
        <div className="text-center py-6 text-muted-foreground border border-dashed border-border rounded-lg">
          <Video className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p>No videos added. Click "Add Video" to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {videos.map((video, index) => (
            <Card key={video.id} className="bg-secondary/30 border-border/50">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex flex-col gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => moveVideo(index, index - 1)}
                      disabled={index === 0}
                    >
                      <GripVertical className="h-4 w-4 rotate-90" />
                    </Button>
                  </div>
                  <span className="text-sm font-medium flex-1">Video {index + 1}</span>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Label 
                        htmlFor={`lock-${video.id}`} 
                        className={cn(
                          "text-xs cursor-pointer flex items-center gap-1",
                          video.is_locked ? "text-amber-500" : "text-muted-foreground"
                        )}
                      >
                        {video.is_locked ? (
                          <>
                            <Lock className="h-3 w-3" />
                            Locked
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3" />
                            Unlocked
                          </>
                        )}
                      </Label>
                      <Switch
                        id={`lock-${video.id}`}
                        checked={video.is_locked}
                        onCheckedChange={(checked) => updateVideo(index, 'is_locked', checked)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeVideo(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Title</Label>
                    <Input
                      placeholder="Video title"
                      value={video.title}
                      onChange={(e) => updateVideo(index, 'title', e.target.value)}
                      required
                      className="bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Video URL</Label>
                    <Input
                      placeholder="https://example.com/video.mp4"
                      value={video.url}
                      onChange={(e) => updateVideo(index, 'url', e.target.value)}
                      required
                      className={cn(
                        "bg-secondary/50",
                        video.url && !isValidVideoUrl(video.url) && "border-destructive"
                      )}
                    />
                    {video.url && !isValidVideoUrl(video.url) && (
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        URL must start with http:// or https://
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  {video.is_locked 
                    ? "🔒 Skip prevention enabled - students must watch without skipping" 
                    : "🔓 Free playback - students can skip and seek freely"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoManager;
