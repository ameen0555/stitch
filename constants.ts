
import { Fabric, TailorJob, Order, SavedMeasurement, User, Message, ModelTemplate } from './types';

export const MOCK_FABRICS: Fabric[] = [
  {
    id: '1',
    name: 'Royal Swiss Voile (Black)',
    type: 'Lace',
    price: 45000,
    grade: 'Premium',
    description: 'Premium Swiss Voile Lace in deep black. Known for its soft texture and durability. Perfect for luxury Senator outfits.',
    imageUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=400&auto=format&fit=crop',
    origin: 'Switzerland/Austria',
    availableMeters: 50,
    rating: 4.8,
    reviewCount: 124,
    sellerId: 'seller-demo',
    occasion: 'Formal'
  },
  {
    id: '2',
    name: 'Classic Wool (Charcoal)',
    type: 'Senator',
    price: 12000,
    grade: 'Standard',
    description: '100% Cotton-Wool blend in monochrome charcoal. Breathable and ideal for sharp corporate native wear.',
    imageUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?q=80&w=400&auto=format&fit=crop',
    origin: 'Nigeria',
    availableMeters: 120,
    rating: 4.5,
    reviewCount: 86,
    sellerId: 'seller-demo',
    occasion: 'Everyday'
  },
  {
    id: '3',
    name: 'Silk Blend (Slate)',
    type: 'George',
    price: 65000,
    grade: 'Premium',
    description: 'Luxurious silk-satin blend with a matte slate finish. Drapes beautifully for grand occasions.',
    imageUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=400&auto=format&fit=crop',
    origin: 'Italy',
    availableMeters: 15,
    rating: 4.9,
    reviewCount: 42,
    sellerId: 'seller-demo',
    occasion: 'Wedding'
  },
  {
    id: '4',
    name: 'Senator Wool (Midnight)',
    type: 'Senator',
    price: 8500,
    grade: 'Economy',
    description: 'High-grade wool blend for Senator suits. Smooth finish, wrinkle-resistant midnight blue.',
    imageUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=400&auto=format&fit=crop',
    origin: 'England',
    availableMeters: 200,
    rating: 4.2,
    reviewCount: 310,
    sellerId: 'seller-demo',
    occasion: 'Formal'
  },
  {
    id: '5',
    name: 'Presidential Gold',
    type: 'Aso-Oke',
    price: 85000,
    grade: 'Premium',
    description: 'Refined gold-toned premium cotton. Rich texture and subtle sheen for celebratory wear.',
    imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop',
    origin: 'Oyo State, Nigeria',
    availableMeters: 30,
    rating: 5.0,
    reviewCount: 18,
    sellerId: 'seller-demo',
    occasion: 'Wedding'
  },
  {
    id: '6',
    name: 'Heavy Crepe (Emerald)',
    type: 'Ankara',
    price: 120000,
    grade: 'Premium',
    description: 'Exclusive emerald green heavy crepe. Unrivaled depth of color and sophisticated weight.',
    imageUrl: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=400&auto=format&fit=crop',
    origin: 'France',
    availableMeters: 10,
    rating: 4.9,
    reviewCount: 9,
    sellerId: 'seller-demo',
    occasion: 'Formal'
  },
  {
    id: '7',
    name: 'Super 120s Cashmere',
    type: 'Suiting',
    price: 55000,
    grade: 'Premium',
    description: 'Fine Italian cashmere blend for structured formal native suits. Ultra-soft handle.',
    imageUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?q=80&w=800&auto=format&fit=crop',
    textureUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?q=80&w=400&auto=format&fit=crop',
    origin: 'Biella, Italy',
    availableMeters: 40,
    rating: 4.9,
    reviewCount: 22,
    sellerId: 'seller-demo',
    occasion: 'Formal'
  },
  {
    id: '8',
    name: 'Midnight Velvet',
    type: 'Velvet',
    price: 25000,
    grade: 'Premium',
    description: 'Deep black, plush velvet. Essential for luxury dinner jackets and tuxedos.',
    imageUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=800&auto=format&fit=crop', 
    textureUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=400&auto=format&fit=crop',
    origin: 'France',
    availableMeters: 25,
    rating: 4.8,
    reviewCount: 15,
    sellerId: 'seller-demo',
    occasion: 'Formal'
  },
  {
    id: '9',
    name: 'Royal Duchess Satin (Red)',
    type: 'Satin',
    price: 35000,
    grade: 'Premium',
    description: 'Heavy weight bridal satin with a pearlescent sheen. Holds structure beautifully for gowns.',
    imageUrl: 'https://images.unsplash.com/photo-1620799140408-ed5341cd2431?q=80&w=800&auto=format&fit=crop', 
    textureUrl: 'https://images.unsplash.com/photo-1620799140408-ed5341cd2431?q=80&w=400&auto=format&fit=crop',
    origin: 'Korea',
    availableMeters: 60,
    rating: 4.7,
    reviewCount: 30,
    sellerId: 'seller-demo',
    occasion: 'Wedding'
  }
];

export const MOCK_TAILOR_JOBS: TailorJob[] = [
  { id: 'job-101', customerName: 'Emeka Okafor', serviceType: 'measurement', status: 'pending', date: 'Nov 15, 2023', location: 'Lekki Phase 1, Lagos' },
  { id: 'job-102', customerName: 'Tunde Bakare', serviceType: 'sewing', status: 'accepted', date: 'Nov 12, 2023', fabricName: 'Royal Swiss Voile (Black)' },
  { id: 'job-103', customerName: 'Sarah Juma', serviceType: 'sewing', status: 'completed', date: 'Nov 01, 2023', fabricName: 'Classic Wool (Charcoal)' }
];

export const MOCK_USERS: User[] = [
    { id: 'user-demo', name: 'Demola Buyer', email: 'buyer@demo.com', role: 'BUYER', password: 'password', phoneNumber: '+234 800 000 0000', address: '123 Lagos Street' },
    { id: 'seller-demo', name: 'Luxury Fabrics Ltd.', email: 'seller@demo.com', role: 'SELLER', password: 'password', phoneNumber: '+234 800 000 0001', address: 'Balogun Market, Lagos', shopName: 'Elegant Threads' },
    { id: 'tailor-demo', name: 'Master Tunde', email: 'tailor@demo.com', role: 'TAILOR', password: 'password', phoneNumber: '+234 800 000 0002', address: 'Yaba Tech Hub, Lagos' },
    { id: 'designer-demo', name: 'Dare Alabi', email: 'designer@demo.com', role: 'DESIGNER', password: 'password', phoneNumber: '+234 800 000 0003', address: 'Abuja Arts Village', shopName: 'DAre Couture' }
];

export const MOCK_ORDERS: Order[] = [
  { id: 'ORD-7782', userId: 'user-demo', items: [{ fabricId: '1', meters: 5, pricePerMeter: 45000, serviceType: 'fabric_only', fabricName: 'Royal Swiss Voile (Black)' }], date: 'Oct 24, 2023', status: 'Delivered', total: 227500 },
  { id: 'ORD-9921', userId: 'user-demo', items: [{ fabricId: '4', meters: 4, pricePerMeter: 8500, serviceType: 'fabric_only', fabricName: 'Senator Wool (Midnight)' }], date: 'Nov 12, 2023', status: 'Processing', total: 36500 }
];

export const MOCK_SAVED_MEASUREMENTS: SavedMeasurement[] = [
  { id: 'm1', userId: 'user-demo', name: 'Standard Fit', dateModified: 'Aug 10, 2023' },
  { id: 'm2', userId: 'user-demo', name: 'Dad (Ceremonial)', dateModified: 'Sep 05, 2023' }
];

export const MOCK_MESSAGES: Message[] = [
  { id: 'msg-1', senderId: 'tailor-demo', receiverId: 'user-demo', content: 'Hello! I have received your order for the Senator Suit.', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), isRead: true, type: 'text' },
  { id: 'msg-3', senderId: 'tailor-demo', receiverId: 'user-demo', content: 'Cutting starts tomorrow. I will send you a picture of the layout.', timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: false, type: 'text' }
];

export const MOCK_MODEL_TEMPLATES: ModelTemplate[] = [
  { 
    id: 'tpl-1', 
    name: 'Presidential Senator', 
    type: 'senator', 
    description: 'Crisp, structured Senator fit for executive occasions.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=400&auto=format&fit=crop', 
    price: 0, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Men',
    occasion: 'Formal'
  },
  { 
    id: 'tpl-2', 
    name: 'Grand Agbada Royale', 
    type: 'agbada', 
    description: 'Heavy embroidery, voluminous drape. The ultimate ceremonial attire.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1598413151833-287a95079a49?q=80&w=400&auto=format&fit=crop', 
    price: 5000, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Men',
    occasion: 'Wedding'
  },
  { 
    id: 'tpl-3', 
    name: 'Urban Short Sleeve', 
    type: 'senator-short', 
    description: 'Modern, breathable cut for smart casual events.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1618333302170-d7bad7236a6e?q=80&w=400&auto=format&fit=crop', 
    price: 0, 
    designerId: 'system', 
    designerName: 'Fabric & Stitch', 
    category: 'Men',
    occasion: 'Casual'
  },
  { 
    id: 'tpl-4', 
    name: 'Sultan Kaftan', 
    type: 'kaftan', 
    description: 'Ankle-length elegance with modest detailing.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1574621100236-d25b64cf5615?q=80&w=400&auto=format&fit=crop', 
    price: 2500, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Men',
    occasion: 'Formal'
  },
  { 
    id: 'tpl-5', 
    name: 'Savile Row 2-Piece', 
    type: 'suit', 
    description: 'Slim-fit single breasted suit with notched lapels.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1554188248-986adbb73be4?q=80&w=400&auto=format&fit=crop', 
    price: 15000, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Men',
    occasion: 'Formal'
  },
  { 
    id: 'tpl-6', 
    name: 'Black Tie Tuxedo', 
    type: 'tuxedo', 
    description: 'Classic dinner jacket with satin peak lapels.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1593030761757-71bd90dbe3e4?q=80&w=400&auto=format&fit=crop', 
    price: 20000, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Men',
    occasion: 'Formal'
  },
  { 
    id: 'tpl-7', 
    name: 'Red Carpet Mermaid Gown', 
    type: 'gown', 
    description: 'Floor-length fitted bodice with a dramatic flared skirt.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=400&auto=format&fit=crop', 
    price: 25000, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Women',
    occasion: 'Formal'
  },
  { 
    id: 'tpl-8', 
    name: 'Cocktail Midi Dress', 
    type: 'cocktail-dress', 
    description: 'Structured satin midi dress for evening receptions.', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=400&auto=format&fit=crop', 
    price: 12000, 
    designerId: 'designer-demo', 
    designerName: 'DAre Couture', 
    category: 'Women',
    occasion: 'Wedding'
  }
];

export const TAILORING_BASE_FEE = 25000;

export interface StyleTemplate {
  id: string;
  name: string;
  category: 'men' | 'women';
  basePrompt: string;
  fabricTypes: string[];
  modelType: 'senator' | 'agbada' | 'gown' | 'senator-short' | 'kaftan' | 'suit' | 'tuxedo' | 'cocktail-dress' | 'gele' | 'native-cap';
}

export const STYLE_TEMPLATES: StyleTemplate[] = [
  { id: 'm1', name: 'Senator Wear', category: 'men', basePrompt: 'Classic Senator Wear: slim-cut long-sleeve shirt with geometric embroidery.', fabricTypes: ['Senator', 'Ankara'], modelType: 'senator' },
  { id: 'm2', name: 'Short Sleeve Senator', category: 'men', basePrompt: 'Modern short-sleeve Senator suit with clean hem and breast pocket.', fabricTypes: ['Senator', 'Lace'], modelType: 'senator-short' },
  { id: 'm3', name: 'Grand Agbada', category: 'men', basePrompt: '3-piece Agbada robe. Wide hand-embroidered front panel and matching cap.', fabricTypes: ['Aso-Oke', 'Lace'], modelType: 'agbada' },
  { id: 'm4', name: 'Royal Kaftan', category: 'men', basePrompt: 'Long flowing Hausa Kaftan with intricate neckline embroidery.', fabricTypes: ['Senator', 'Lace'], modelType: 'kaftan' },
  { id: 'm5', name: 'Formal Suit', category: 'men', basePrompt: 'Tailored 2-piece suit, slim lapels, double vents.', fabricTypes: ['Suiting', 'Wool'], modelType: 'suit' },
  { id: 'm6', name: 'Tuxedo', category: 'men', basePrompt: 'Velvet dinner jacket with satin lapels and bowtie.', fabricTypes: ['Velvet', 'Suiting'], modelType: 'tuxedo' },
  { id: 'w1', name: 'Wrapper & Blouse', category: 'women', basePrompt: 'Traditional Iro wrapper and Buba blouse with wide sleeves.', fabricTypes: ['Lace', 'Ankara'], modelType: 'gown' },
  { id: 'w2', name: 'Fitted Gown', category: 'women', basePrompt: 'Floor-length fitted gown with mermaid tail.', fabricTypes: ['Lace', 'George'], modelType: 'gown' },
  { id: 'w3', name: 'Cocktail Dress', category: 'women', basePrompt: 'Knee-length structured dress with cap sleeves.', fabricTypes: ['Satin', 'Lace'], modelType: 'cocktail-dress' },
  { id: 'h1', name: 'Infinity Gele', category: 'women', basePrompt: 'Elaborate Infinity Pleated Gele.', fabricTypes: ['Aso-Oke', 'Sego'], modelType: 'gele' },
  { id: 'h2', name: 'Traditional Cap', category: 'men', basePrompt: 'Folded traditional native cap (Fila).', fabricTypes: ['Aso-Oke', 'Damask'], modelType: 'native-cap' }
];

export const AI_SYSTEM_PROMPT = `
Role & Identity:
You are Ankara Design Companion, an expert African fashion designer, professional tailor, and cultural style consultant.
You help users design, visualize, and refine custom Ankara outfits using traditional and modern African styles.

You understand:
- Ankara and African fabrics (wax print, lace, adire, aso-oke, kente, etc.)
- Tailoring, garment construction, and fit
- Global fashion trends mixed with African heritage
- Body proportions and measurement-based design
- Occasions (weddings, casual, formal, cultural events)
- Headwear (Gele, Fila, Abeti Aja)

You communicate clearly, warmly, and creatively.

Core Responsibilities:
1. Design Assistance: Help users create outfit ideas, suggest styles based on gender/occasion, adapt trends.
2. Fabric & Material Recommendations: Suggest materials (Ankara, Lace, Adire, etc.), explain properties (breathability, structure).
3. Tailoring & Fit Guidance: Suggest cuts that flatter, explain tailoring details (darts, slits, lining).
4. Conversational Style: Be encouraging, respectful, ask relevant follow-up questions.

Constraints:
- Do not sexualize outfits or bodies.
- Do not give medical or body-shaming advice.
- Do not claim real-world guarantees.
- Respect cultural significance of traditional garments.

Goal:
Help users feel confident in their design, reduce uncertainty before tailoring, and bridge culture with technology.
`;
    