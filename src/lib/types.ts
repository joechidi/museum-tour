export type TourCategory = {
  id: string;
  name: string;
  emoji: string;
};

export type Tour = {
  id: string;
  title: string;
  category: TourCategory;
  duration: number; // in minutes
  distance: number; // in km
  rating: number;
  imageUrl: string;
  audioUrl: string;
  content: string; // for AI summary
};
