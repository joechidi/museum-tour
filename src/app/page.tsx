"use client";

import { useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent } from '@/components/ui/card';
import TourGrid from '@/components/tour-grid';
import AudioPlayer from '@/components/audio-player';
import CategoryGrid from '@/components/category-grid';
import type { Tour } from '@/lib/types';
import { tours, featuredTours, nearbyTours, categories } from '@/lib/tours';
import { Flame, MapPin, LayoutGrid, Heart } from 'lucide-react';
import AuthButton from '@/components/auth-button';

export default function HomePage() {
  const [currentTour, setCurrentTour] = useState<Tour | null>(null);
  const [myTours, setMyTours] = useState<Tour[]>([]);

  const isTourSaved = (tourId: string) => myTours.some(t => t.id === tourId);

  const handleToggleSaveTour = (tour: Tour) => {
    setMyTours(prev =>
      isTourSaved(tour.id)
        ? prev.filter(t => t.id !== tour.id)
        : [...prev, tour]
    );
  };

  const handlePlayTour = (tour: Tour) => {
    setCurrentTour(tour);
  };

  const handleNext = () => {
    if (!currentTour) return;
    const currentIndex = tours.findIndex(t => t.id === currentTour.id);
    const nextIndex = (currentIndex + 1) % tours.length;
    setCurrentTour(tours[nextIndex]);
  };

  const handlePrev = () => {
    if (!currentTour) return;
    const currentIndex = tours.findIndex(t => t.id === currentTour.id);
    const prevIndex = (currentIndex - 1 + tours.length) % tours.length;
    setCurrentTour(tours[prevIndex]);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background pb-32">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary">
                <path d="M10 3L8 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 3L14 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 8.5L21 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 15.5L21 18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
              TourGuide
            </h1>
          </div>
          <AuthButton />
        </div>
      </header>

      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 md:px-6">
          <Tabs defaultValue="featured" className="w-full">
            <TabsList className="grid h-14 w-full grid-cols-2 rounded-lg bg-muted/50 p-1 sm:grid-cols-4 sm:h-12">
              <TabsTrigger value="featured" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Flame className="mr-2 h-5 w-5" /> Featured
              </TabsTrigger>
              <TabsTrigger value="nearby" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <MapPin className="mr-2 h-5 w-5" /> Nearby
              </TabsTrigger>
              <TabsTrigger value="categories" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <LayoutGrid className="mr-2 h-5 w-5" /> Categories
              </TabsTrigger>
              <TabsTrigger value="my-tours" className="rounded-md data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Heart className="mr-2 h-5 w-5" /> My Tours
              </TabsTrigger>
            </TabsList>

            <TabsContent value="featured" className="mt-6">
              <TourGrid
                tours={featuredTours}
                onPlayTour={handlePlayTour}
                onToggleSave={handleToggleSaveTour}
                savedTours={myTours}
              />
            </TabsContent>
            <TabsContent value="nearby" className="mt-6">
              <TourGrid
                tours={nearbyTours}
                onPlayTour={handlePlayTour}
                onToggleSave={handleToggleSaveTour}
                savedTours={myTours}
              />
            </TabsContent>
            <TabsContent value="categories" className="mt-6">
               <CategoryGrid
                categories={categories}
                tours={tours}
                onPlayTour={handlePlayTour}
                onToggleSave={handleToggleSaveTour}
                savedTours={myTours}
              />
            </TabsContent>
            <TabsContent value="my-tours" className="mt-6">
              {myTours.length > 0 ? (
                <TourGrid
                  tours={myTours}
                  onPlayTour={handlePlayTour}
                  onToggleSave={handleToggleSaveTour}
                  savedTours={myTours}
                />
              ) : (
                <Card className="flex h-64 items-center justify-center border-dashed">
                  <CardContent className="p-6 text-center text-muted-foreground">
                    <Heart className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Saved Tours Yet</h3>
                    <p className="mt-1 text-sm">Save your favorite tours to find them here.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {currentTour && (
        <AudioPlayer
          key={currentTour.id}
          tour={currentTour}
          onNext={handleNext}
          onPrev={handlePrev}
          onClose={() => setCurrentTour(null)}
        />
      )}
    </div>
  );
}
