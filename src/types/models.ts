export type KitType = 'Home' | 'Away' | 'Third' | 'Retro' | 'Training';
export type KitVersion = 'Fan Version' | 'Player Version';
export type JerseySize = 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type Continent = 'Africa' | 'Europe' | 'South America' | 'North America' | 'Asia';
export type RetroDecade = '1980s' | '1990s' | '2000s' | '2010s';

export type JerseyPattern =
  | 'solid'
  | 'vertical-stripes'
  | 'pinstripes'
  | 'hoops'
  | 'sash'
  | 'half-split'
  | 'chevron'
  | 'geometric-jacquard'
  | 'retro-diamonds'
  | 'center-band'
  | 'gradient-fade';

export interface JerseyDesign {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  collarColor: string;
  collarStyle: 'v-neck' | 'crew' | 'polo-retro';
  sleeveColor?: string;
  pattern: JerseyPattern;
  stripeCount?: number;
  sponsorText?: string;
  brandMark: 'kitlocker-wing' | 'tri-stripe' | 'apex-cat' | 'heritage-diamond';
  crestShape: 'shield' | 'circle' | 'diamond' | 'crest-classic';
  crestMonogram: string;
  crestBg: string;
  crestFg: string;
  numberColor: string;
  fabricFinish?: 'matte-knit' | 'player-jacquard' | 'vintage-cotton';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  club: string;
  clubSlug: string;
  league: string;
  country: string;
  continent?: Continent;
  isNationalTeam: boolean;
  season: string;
  kitType: KitType;
  isRetro: boolean;
  retroDecade?: RetroDecade;
  isNewDrop: boolean;
  featuredRank: number;
  popularity: number;
  price: number; // ZAR (Fan Version base price)
  playerVersionDelta: number; // Additional ZAR for Player Version
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockNote: string;
  sizes: JerseySize[];
  availableColors: { name: string; hex: string }[];
  clubColor: string;
  secondaryClubColor: string;
  description: string;
  storyNote: string;
  details: string[];
  materials: string;
  authenticityNote: string;
  tags: string[];
  associatedPlayers: string[];
  design: JerseyDesign;
  imageUrl?: string;
  crestUrl?: string;
  isAccessory?: boolean;
}

export interface League {
  id: string;
  slug: string;
  name: string;
  country: string;
  tagline: string;
  accentColor: string;
}

export interface Club {
  slug: string;
  name: string;
  shortName: string;
  nickname: string;
  city: string;
  country: string;
  league: string;
  leagueSlug: string;
  founded: number;
  stadium: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  crestMonogram: string;
  crestShape: 'shield' | 'circle' | 'diamond' | 'crest-classic';
  crestUrl?: string;
  heritageQuote: string;
}

export interface NationalTeam {
  slug: string;
  name: string;
  nickname: string;
  country: string;
  continent: Continent;
  confederation: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  crestMonogram: string;
  crestUrl?: string;
  featuredSpotlight?: boolean;
  heritageLine: string;
}

export interface Personalisation {
  enabled: boolean;
  playerName: string;
  number: string;
  fee: number;
}

export interface CartItem {
  key: string; // productId + size + version + personalisation hash
  productId: string;
  quantity: number;
  size: JerseySize;
  version: KitVersion;
  unitPrice: number;
  personalisation?: Personalisation;
}

export interface WishlistItem {
  productId: string;
  addedAt: string;
}

export interface Customer {
  id?: string;
  email: string;
  firstName: string;
  surname: string;
  phone: string;
  isGuest: boolean;
}

export interface Address {
  id: string;
  label?: string;
  streetAddress: string;
  suburb: string;
  city: string;
  province: SouthAfricanProvince;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export type SouthAfricanProvince =
  | 'Gauteng'
  | 'Western Cape'
  | 'KwaZulu-Natal'
  | 'Eastern Cape'
  | 'Free State'
  | 'Limpopo'
  | 'Mpumalanga'
  | 'North West'
  | 'Northern Cape';

export type DeliveryMethodId = 'standard' | 'express' | 'collection';

export interface DeliveryMethod {
  id: DeliveryMethodId;
  name: string;
  eta: string;
  description: string;
  cost: number;
  freeOverThreshold?: boolean;
}

export type PaymentMethodId = 'card' | 'apple_pay' | 'google_pay' | 'payfast';

export type OrderStatus =
  | 'Order Received'
  | 'Preparing Your Kit'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered';

export interface OrderItem {
  productId: string;
  productName: string;
  club: string;
  size: JerseySize;
  version: KitVersion;
  quantity: number;
  unitPrice: number;
  personalisation?: Personalisation;
}

export interface Order {
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  estimatedDelivery: string;
  customer: Customer;
  address: Address;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethodId;
  paymentProviderReference: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCost: number;
  discount: number;
  promoCode?: string;
  total: number;
}
