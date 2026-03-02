
// Base Entity for Audit and Soft Deletes
export interface BaseEntity {
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null; // Soft Delete Flag
}

// Activity logging for auditing user actions
export interface ActivityLog extends BaseEntity {
  id: string;
  userId: string;
  action: 'LOGIN' | 'DELETE_ITEM' | string;
  details: string;
  timestamp: string;
}

export interface Fabric extends BaseEntity {
  id: string;
  name: string;
  type: 'Ankara' | 'Lace' | 'Aso-Oke' | 'George' | 'Senator' | 'Suiting' | 'Velvet' | 'Satin' | 'Chiffon'; // Added English Formal types
  price: number;
  grade: 'Premium' | 'Standard' | 'Economy'; 
  description: string;
  imageUrl: string;
  textureUrl: string; // Used for 3D mapping
  origin: string;
  availableMeters: number;
  rating: number;
  reviewCount: number;
  sellerId?: string; // Links fabric to a seller
  isPublished?: boolean;
  occasion?: 'Formal' | 'Casual' | 'Wedding' | 'Everyday'; // New field for filters
  bulkThreshold?: number; // Minimum yards for bulk discount
  bulkDiscount?: number; // Percentage off (e.g. 10 for 10%)
}

export interface MeasurementProfile extends BaseEntity {
  id: string;
  gender: 'male' | 'female';
  neck: number;
  shoulder: number;
  chest: number;
  waist: number;
  hips: number;
  sleeveLength: number;
  dressLength?: number;
  trouserLength?: number;
}

export interface OrderItem {
  fabricId: string;
  meters: number;
  pricePerMeter: number;
  serviceType: 'fabric_only' | 'tailoring';
  modelStyle?: ModelStyleType;
  fabricName?: string; // Cache for display
  designPrice?: number;
  designName?: string;
}

export interface CartItem {
  fabricId: string;
  meters: number;
  customizationNotes?: string;
  measurements?: MeasurementProfile; // If they select a saved profile
  serviceType: 'fabric_only' | 'tailoring';
  modelStyle?: ModelStyleType; // Tracks if they chose Senator, Agbada, etc.
  designPrice?: number; // Cost of the digital design license
  designName?: string; // Name of the premium design used
}

export interface AIStyleResponse {
  description: string;
  imageUrl?: string;
}

export type UserRole = 'BUYER' | 'SELLER' | 'TAILOR' | 'DESIGNER';

export interface User extends BaseEntity {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phoneNumber?: string;
  address?: string;
  password?: string; 
  shopName?: string; // Seller/Designer specific
  bankName?: string; // Seller specific
  accountNumber?: string; // Seller specific
}

export interface AuthSession {
  token: string;
  expiry: number;
  userId: string;
  role: UserRole;
}

export interface TailorJob extends BaseEntity {
  id: string;
  customerName: string;
  serviceType: 'measurement' | 'sewing';
  status: 'pending' | 'accepted' | 'completed' | 'declined';
  date: string;
  location?: string;
  fabricName?: string;
  styleDetails?: string; 
}

export interface Order extends BaseEntity {
  id: string;
  items: OrderItem[]; // Now structured for filtering
  date: string;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  total: number;
  userId: string; // Link order to user
}

export interface SavedMeasurement extends BaseEntity {
  id: string;
  name: string; // e.g., "My Agbada", "Dad"
  dateModified: string;
  userId: string;
}

export interface Favorite extends BaseEntity {
  id: string;
  userId: string;
  itemId: string; // ID of the fabric, tailor, etc.
  itemType: 'fabric' | 'tailor'; 
  dateAdded: string;
}

export interface Message extends BaseEntity {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string; // ISO string
  isRead: boolean;
  type: 'text' | 'image' | 'design_ref';
}

export type ModelStyleType = 'senator' | 'senator-short' | 'kaftan' | 'agbada' | 'suit' | 'tuxedo' | 'gown' | 'cocktail-dress' | 'gele' | 'native-cap';

export interface ModelTemplate {
  id: string;
  name: string;
  type: ModelStyleType;
  description: string;
  thumbnailUrl: string;
  price: number; // 0 for free models
  designerId: string;
  designerName: string;
  category: 'Men' | 'Women' | 'Unisex';
  occasion: 'Formal' | 'Casual' | 'Wedding' | 'Everyday';
}

export interface SavedModel extends BaseEntity {
  id: string;
  templateId: string;
  userId: string;
  customName?: string;
  dateAdded: string;
}

export enum ViewState {
  HOME = 'HOME',
  MARKETPLACE = 'MARKETPLACE',
  FABRIC_DETAIL = 'FABRIC_DETAIL',
  CUSTOMIZE = 'CUSTOMIZE',
  TAILORING = 'TAILORING',
  CHECKOUT = 'CHECKOUT',
  SELLER_DASHBOARD = 'SELLER_DASHBOARD',
  TAILOR_DASHBOARD = 'TAILOR_DASHBOARD',
  DESIGNER_DASHBOARD = 'DESIGNER_DASHBOARD',
  PROFILE = 'PROFILE',
  SELLER_PROFILE = 'SELLER_PROFILE'
}