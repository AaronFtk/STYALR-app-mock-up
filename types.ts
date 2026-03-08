
export type Category = 'Top' | 'Bottom' | 'Shoes' | 'Outerwear' | 'One-piece' | 'Accessory' | 'Bag';
export type Source = 'wardrobe' | 'community' | 'shopping';

export interface ClothingItem {
  id: string;
  images: string[];
  primaryImage: string;
  category: Category;
  colors: string[];
  tags: string[];
  source: Source;
  isFavourite?: boolean;
  metadata: {
    brand: string;
    price: number | null;
    link: string | null;
  };
}

export interface Product {
  id: string;
  thumbnail: string;
  brand: string;
  price: number;
  currency: string;
  shortDesc: string;
  externalLink: string;
  // Added properties for compatibility with TryOnCore slot system and filtering
  category?: Category;
  source?: Source;
}

export interface Outfit {
  id: string;
  itemIds: string[];
  previewImage: string;
  occasion: string;
  notes: string;
  // Added properties for compatibility with TryOnCore state
  name?: string;
  selectedItems?: (ClothingItem | Product)[];
  date?: string;
}

export interface BodyDNA {
  level1?: {
    heightCm: number;
    weightKg: number;
    gender: 'male' | 'female' | 'non-binary';
    shape: 'hourglass' | 'pear' | 'rectangle' | 'inverted-triangle' | 'apple';
  };
  level2?: {
    bust: number;
    waist: number;
    hip: number;
    preferredSize: string;
  };
  level3?: {
    basePhoto: string;
  };
}

export interface User {
  id: string;
  displayName: string;
  avatar: string;
  bodyDNA: BodyDNA;
  wardrobeIds: string[];
  savedOutfits: Outfit[];
  wishlist: (ClothingItem | Product)[];
  wishlistIds: string[]; // Keep for quick lookup if needed, but we'll primarily use wishlist
  followingIds: string[];
}

export enum Tab {
  HOME = 'home',
  WARDROBE = 'wardrobe',
  TRYON = 'tryon',
  COMMUNITY = 'community',
  PROFILE = 'profile'
}
