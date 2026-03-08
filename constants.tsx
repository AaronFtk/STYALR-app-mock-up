
import { User, ClothingItem, Product, Outfit } from './types';

export const CATEGORIES = [
  { id: 'Top', label: 'Tops' },
  { id: 'Bottom', label: 'Bottoms' },
  { id: 'Outerwear', label: 'Outerwear' },
  { id: 'Shoes', label: 'Shoes' },
  { id: 'One-piece', label: 'One-pieces' },
  { id: 'Accessory', label: 'Accessories' },
  { id: 'Bag', label: 'Bags' },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod_100",
    thumbnail: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=400&auto=format&fit=crop",
    brand: "BrandX",
    price: 79.99,
    currency: "USD",
    shortDesc: "Minimal leather sneakers",
    externalLink: "https://example.com/prod_100",
    category: "Shoes",
    source: "shopping"
  },
  {
    id: "prod_101",
    thumbnail: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=400&auto=format&fit=crop",
    brand: "Luxe Denim",
    price: 120.00,
    currency: "USD",
    shortDesc: "Slim fit raw denim",
    externalLink: "#",
    category: "Bottom",
    source: "shopping"
  }
];

export const ECOMMERCE_PRODUCTS = DEMO_PRODUCTS;

export const INITIAL_WARDROBE: ClothingItem[] = [
  {
    id: "item_001",
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&auto=format&fit=crop"],
    primaryImage: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&auto=format&fit=crop",
    category: "Top",
    colors: ["navy"],
    tags: ["shirt", "cotton", "daily casual", "plain"],
    source: "wardrobe",
    metadata: { brand: "", price: null, link: null }
  },
  {
    id: "item_002",
    images: ["https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=400&auto=format&fit=crop"],
    primaryImage: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=400&auto=format&fit=crop",
    category: "Bottom",
    colors: ["blue"],
    tags: ["jeans", "denim", "daily casual", "plain"],
    source: "wardrobe",
    metadata: { brand: "", price: null, link: null }
  },
  {
    id: "item_003",
    images: ["https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=400&auto=format&fit=crop"],
    primaryImage: "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=400&auto=format&fit=crop",
    category: "Outerwear",
    colors: ["black"],
    tags: ["leather jacket", "leather", "gothic", "plain"],
    source: "wardrobe",
    metadata: { brand: "", price: null, link: null }
  },
  {
    id: "item_004",
    images: ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=400&auto=format&fit=crop"],
    primaryImage: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=400&auto=format&fit=crop",
    category: "Top",
    colors: ["black"],
    tags: ["t-shirt", "cotton", "techwear", "graphics"],
    source: "wardrobe",
    metadata: { brand: "", price: null, link: null }
  }
];

export const DEMO_OUTFITS: Outfit[] = [
  {
    id: "look_001",
    itemIds: ["item_001", "prod_100"],
    previewImage: "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop",
    occasion: "casual_office",
    notes: "Navy casual office look"
  }
];

export const INITIAL_USER: User = {
  id: "user_001",
  displayName: "Alex Chen",
  avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
  bodyDNA: {
    level1: { heightCm: 175, weightKg: 68, gender: 'female', shape: "hourglass" },
    level2: { bust: 90, waist: 70, hip: 95, preferredSize: "M" },
    level3: { basePhoto: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=800&auto=format&fit=crop" }
  },
  wardrobeIds: ["item_001", "item_002", "item_003", "item_004"],
  savedOutfits: DEMO_OUTFITS,
  wishlist: [],
  wishlistIds: ["prod_100"],
  followingIds: []
};
