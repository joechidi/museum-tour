'use client';

import { useState } from 'react';
import type { Tour, TourCategory } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import TourGrid from '@/components/tour-grid';
import { cn } from '@/lib/utils';

interface CategoryGridProps {
  categories: TourCategory[];
  tours: Tour[];
  onPlayTour: (tour: Tour) => void;
  onToggleSave: (tour: Tour) => void;
  isTourSaved: (tourId: string) => boolean;
}

export default function CategoryGrid({ categories, tours, isTourSaved, ...rest }: CategoryGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredTours = selectedCategory
    ? tours.filter(tour => tour.category.id === selectedCategory)
    : tours;

  const handleSelectCategory = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={!selectedCategory ? 'default' : 'secondary'}
          onClick={() => handleSelectCategory(null)}
          className={cn(
            'cursor-pointer rounded-full border-2 px-4 py-2 text-sm transition-all',
            !selectedCategory
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-transparent hover:bg-muted'
          )}
        >
          All
        </Badge>
        {categories.map(category => (
          <Badge
            key={category.id}
            onClick={() => handleSelectCategory(category.id)}
            className={cn(
              'cursor-pointer rounded-full border-2 px-4 py-2 text-sm transition-all',
              selectedCategory === category.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-transparent hover:bg-muted'
            )}
            variant={selectedCategory === category.id ? 'default' : 'secondary'}
          >
            {category.emoji} {category.name}
          </Badge>
        ))}
      </div>
      <TourGrid tours={filteredTours} isTourSaved={isTourSaved} {...rest} />
    </div>
  );
}
