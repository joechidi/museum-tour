"use client";

import { useState, useMemo } from 'react';
import AudioPlayer from '@/components/audio-player';
import type { Tour } from '@/lib/types';
import { Flame, MapPin, LayoutGrid, Heart } from 'lucide-react';
import AuthButton from '@/components/auth-button';
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger } from '@/components/ui/sidebar';
import TourGrid from '@/components/tour-grid';
import { Card, CardContent } from '@/components/ui/card';
import CategoryGrid from '@/components/category-grid';
import { useCollection, useFirestore, useUser, useMemoFirebase, setDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function HomePage() {
  const [currentTour, setCurrentTour] = useState<Tour | null>(null);
  const [activeTab, setActiveTab] = useState('featured');
  const firestore = useFirestore();
  const { user } = useUser();

  const toursQuery = useMemoFirebase(() => collection(firestore, 'tours'), [firestore]);
  const { data: tours, isLoading: toursLoading } = useCollection<Tour>(toursQuery);

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories, isLoading: categoriesLoading } = useCollection(categoriesQuery);
  
  const userToursQuery = useMemoFirebase(() => user ? collection(firestore, `users/${user.uid}/userTours`) : null, [firestore, user]);
  const { data: userTours } = useCollection(userToursQuery);

  const savedTours = useMemo(() => {
    if (!tours || !userTours) return [];
    const savedTourIds = new Set(userTours.filter(ut => ut.saved).map(ut => ut.tourId));
    return tours.filter(tour => savedTourIds.has(tour.id));
  }, [tours, userTours]);

  const isTourSaved = (tourId: string) => {
    return userTours?.some(t => t.tourId === tourId && t.saved) ?? false;
  }

  const handleToggleSaveTour = (tour: Tour) => {
    if (!user) return; // Or prompt to login
    const userTourRef = doc(firestore, `users/${user.uid}/userTours`, tour.id);
    if (isTourSaved(tour.id)) {
      deleteDocumentNonBlocking(userTourRef);
    } else {
      setDocumentNonBlocking(userTourRef, { userId: user.uid, tourId: tour.id, saved: true, downloaded: false }, { merge: true });
    }
  };

  const handlePlayTour = (tour: Tour) => {
    setCurrentTour(tour);
  };

  const handleNext = () => {
    if (!currentTour || !tours) return;
    const currentIndex = tours.findIndex(t => t.id === currentTour.id);
    const nextIndex = (currentIndex + 1) % tours.length;
    setCurrentTour(tours[nextIndex]);
  };

  const handlePrev = () => {
    if (!currentTour || !tours) return;
    const currentIndex = tours.findIndex(t => t.id === currentTour.id);
    const prevIndex = (currentIndex - 1 + tours.length) % tours.length;
    setCurrentTour(tours[prevIndex]);
  };

  const featuredTours = useMemo(() => tours?.slice(0, 4) || [], [tours]);
  const nearbyTours = useMemo(() => tours?.slice(4, 8) || [], [tours]);

  const renderContent = () => {
    if (toursLoading || categoriesLoading) {
      return <div className="flex h-64 items-center justify-center"><p>Loading tours...</p></div>;
    }
    
    switch (activeTab) {
      case 'featured':
        return <TourGrid tours={featuredTours} onPlayTour={handlePlayTour} onToggleSave={handleToggleSaveTour} isTourSaved={isTourSaved} />;
      case 'nearby':
        return <TourGrid tours={nearbyTours} onPlayTour={handlePlayTour} onToggleSave={handleToggleSaveTour} isTourSaved={isTourSaved} />;
      case 'categories':
        return <CategoryGrid categories={categories || []} tours={tours || []} onPlayTour={handlePlayTour} onToggleSave={handleToggleSaveTour} isTourSaved={isTourSaved} />;
      case 'my-tours':
        return savedTours.length > 0 ? (
          <TourGrid tours={savedTours} onPlayTour={handlePlayTour} onToggleSave={handleToggleSaveTour} isTourSaved={isTourSaved} />
        ) : (
          <Card className="flex h-64 items-center justify-center border-dashed">
            <CardContent className="p-6 text-center text-muted-foreground">
              <Heart className="mx-auto h-12 w-12" />
              <h3 className="mt-4 text-lg font-semibold">No Saved Tours Yet</h3>
              <p className="mt-1 text-sm">Save your favorite tours to find them here.</p>
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background pb-32">
      <Sidebar>
        <SidebarContent>
          <SidebarHeader>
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
          </SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActiveTab('featured')} isActive={activeTab === 'featured'}>
                <Flame className="mr-2 h-5 w-5" /> Featured
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActiveTab('nearby')} isActive={activeTab === 'nearby'}>
                <MapPin className="mr-2 h-5 w-5" /> Nearby
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActiveTab('categories')} isActive={activeTab === 'categories'}>
                <LayoutGrid className="mr-2 h-5 w-5" /> Categories
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => setActiveTab('my-tours')} isActive={activeTab === 'my-tours'}>
                <Heart className="mr-2 h-5 w-5" /> My Tours
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-sm">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="md:hidden"/>
              <h2 className="text-xl font-semibold capitalize">{activeTab.replace('-', ' ')}</h2>
            </div>
            <AuthButton />
          </div>
        </header>

        <main className="flex-1">
          <div className="container mx-auto px-4 py-8 md:px-6">
            {renderContent()}
          </div>
        </main>
      </SidebarInset>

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
