
export enum Category {
  TRADITION = 'Tradisi',
  CUISINE = 'Kuliner',
  ART = 'Seni & Musik',
  ARCHITECTURE = 'Arsitektur',
  HISTORY = 'Sejarah',
  FESTIVAL = 'Festival'
}

export interface Documentary {
  id: string;
  title: string;
  description: string;
  category: Category;
  location: string;
  imageUrl: string;
  videoUrl?: string;
  dateAdded: string;
  shortHistory?: string; // Field baru untuk input manual
}

export interface AppState {
  documentaries: Documentary[];
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: Category | 'All';
  isAddingNew: boolean;
}
