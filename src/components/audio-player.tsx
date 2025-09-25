'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import type { Tour } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card } from '@/components/ui/card';
import { Play, Pause, SkipBack, SkipForward, X } from 'lucide-react';
import { placeholderImages } from '@/lib/placeholder-images';

interface AudioPlayerProps {
  tour: Tour;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export default function AudioPlayer({ tour, onNext, onPrev, onClose }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const imageInfo = placeholderImages[tour.id];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset and play new tour
    audio.src = tour.audioUrl;
    audio.currentTime = 0;
    setProgress(0);
    const playPromise = audio.play();

    if (playPromise !== undefined) {
        playPromise.then(() => setIsPlaying(true)).catch(e => {
            console.error("Audio play failed:", e)
            setIsPlaying(false);
        });
    }

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTime(audio.currentTime);
      }
    };
    
    const setAudioDuration = () => {
        if(audio.duration && audio.duration !== Infinity){
             setDuration(audio.duration);
        }
    };
    const handleEnded = () => onNext();

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', setAudioDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', setAudioDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [tour, onNext]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };
  
  const handleSliderChange = (value: number[]) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const newTime = (value[0] / 100) * duration;
    audio.currentTime = newTime;
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || timeInSeconds === 0) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-2 sm:p-4 animate-in slide-in-from-bottom-full">
      <Card className="w-full max-w-5xl mx-auto shadow-2xl">
        <div className="relative flex items-center gap-4 p-3">
          <audio ref={audioRef} />

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1 h-7 w-7 sm:hidden"
            onClick={onClose}
            aria-label="Close player"
          >
            <X className="h-4 w-4" />
          </Button>
          
          <Image
            src={tour.imageUrl}
            alt={tour.title}
            width={64}
            height={64}
            className="hidden h-16 w-16 rounded-md object-cover sm:block"
            data-ai-hint={imageInfo?.imageHint || ''}
          />

          <div className="flex-1 overflow-hidden md:hidden">
            <p className="truncate font-headline text-base font-semibold">{tour.title}</p>
            <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous tour">
                    <SkipBack className="h-5 w-5" />
                </Button>
                <Button size="icon" onClick={togglePlayPause} className="h-10 w-10" aria-label={isPlaying ? 'Pause' : 'Play'}>
                    {isPlaying ? <Pause className="h-5 w-5 fill-background" /> : <Play className="h-5 w-5 fill-background" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next tour">
                    <SkipForward className="h-5 w-5" />
                </Button>
            </div>
          </div>
          
          <div className="hidden md:flex flex-1 flex-col gap-1">
             <p className="truncate font-headline text-lg font-semibold">{tour.title}</p>
             <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{formatTime(currentTime)}</span>
                <Slider
                    value={[progress]}
                    onValueChange={handleSliderChange}
                    max={100}
                    step={1}
                    className="flex-1"
                />
                <span className="text-xs text-muted-foreground">{formatTime(duration)}</span>
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" size="icon" onClick={onPrev} aria-label="Previous tour">
              <SkipBack className="h-6 w-6" />
            </Button>
            <Button
              size="icon"
              onClick={togglePlayPause}
              className="h-12 w-12"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="h-6 w-6 fill-background" /> : <Play className="h-6 w-6 fill-background" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={onNext} aria-label="Next tour">
              <SkipForward className="h-6 w-6" />
            </Button>
          </div>
          
          <Button variant="ghost" size="icon" className="hidden sm:inline-flex" onClick={onClose} aria-label="Close player">
            <X className="h-5 w-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
