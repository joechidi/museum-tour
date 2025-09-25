import type { Tour } from '@/lib/types';
import TourCard from '@/components/tour-card';

interface TourGridProps {
  tours: Tour[];
  onPlayTour: (tour: Tour) => void;
  onToggleSave: (tour: Tour) => void;
  savedTours: Tour[];
}

export default function TourGrid({ tours, onPlayTour, onToggleSave, savedTours }: TourGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {tours.map(tour => (
        <TourCard
          key={tour.id}
          tour={tour}
          onPlay={onPlayTour}
          onToggleSave={onToggleSave}
          isSaved={savedTours.some(t => t.id === tour.id)}
        />
      ))}
    </div>
  );
}
