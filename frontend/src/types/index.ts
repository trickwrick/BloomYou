export interface CollectionItem {
  id: string;
  title: string;
  description: string;
  image: string;
  href: string;
}

export interface ProductItem {
  id: string;
  name: string;
  scentNotes: string;
  pricePlaceholder: string;
  compareAtPlaceholder?: string;
  image: string;
  gallery?: string[];
  sku?: string;
  collection?: string;
  description?: string;
  availableSizes?: string[];
  stock?: number;
  isDemo: boolean;
}

export interface BrandHighlight {
  id: string;
  title: string;
  subtitle: string;
  iconName: 'sparkles' | 'wind' | 'gift' | 'sun';
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  location: string;
  isDemo: boolean;
}

export interface ContactPayload {
  email: string;
  name?: string;
  message?: string;
  type: 'newsletter' | 'contact';
}
