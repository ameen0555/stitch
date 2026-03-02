
import { Fabric, Order, TailorJob, User, SavedMeasurement, Message, SavedModel, ModelTemplate, Favorite, ActivityLog, AuthSession, BaseEntity, OrderItem } from '../types';
import { MOCK_FABRICS, MOCK_ORDERS, MOCK_TAILOR_JOBS, MOCK_USERS, MOCK_SAVED_MEASUREMENTS, MOCK_MESSAGES, MOCK_MODEL_TEMPLATES } from '../constants';

const KEYS = {
  USERS: 'fs_users',
  FABRICS: 'fs_fabrics',
  ORDERS: 'fs_orders',
  JOBS: 'fs_jobs',
  MEASUREMENTS: 'fs_measurements',
  MESSAGES: 'fs_messages',
  TEMPLATES: 'fs_templates', // New Key
  SAVED_MODELS: 'fs_saved_models',
  FAVORITES: 'fs_favorites',
  ACTIVITY_LOGS: 'fs_activity_logs',
  SESSION: 'fs_auth_session'
};

const safeGet = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.error(`Error parsing ${key} from storage`, e);
    return fallback;
  }
};

const initialize = () => {
  if (typeof window === 'undefined') return;

  const initKey = (key: string, mockData: any) => {
    const current = localStorage.getItem(key);
    if (!current || current === '[]' || current.includes('[object Object]')) {
      localStorage.setItem(key, JSON.stringify(mockData));
    }
  };

  const seededFabrics = MOCK_FABRICS.map(f => ({ 
    ...f, 
    sellerId: f.sellerId || 'seller-demo', 
    isPublished: true 
  }));

  initKey(KEYS.USERS, MOCK_USERS);
  initKey(KEYS.FABRICS, seededFabrics);
  initKey(KEYS.ORDERS, MOCK_ORDERS);
  initKey(KEYS.JOBS, MOCK_TAILOR_JOBS);
  initKey(KEYS.MEASUREMENTS, MOCK_SAVED_MEASUREMENTS);
  initKey(KEYS.MESSAGES, MOCK_MESSAGES);
  initKey(KEYS.TEMPLATES, MOCK_MODEL_TEMPLATES); // Initialize Templates
  
  if (!localStorage.getItem(KEYS.SAVED_MODELS)) localStorage.setItem(KEYS.SAVED_MODELS, '[]');
  if (!localStorage.getItem(KEYS.FAVORITES)) localStorage.setItem(KEYS.FAVORITES, '[]');
  if (!localStorage.getItem(KEYS.ACTIVITY_LOGS)) localStorage.setItem(KEYS.ACTIVITY_LOGS, '[]');
};

initialize();

export const StorageService = {
  logActivity: (userId: string, action: ActivityLog['action'], details: string) => {
    const logs = safeGet<ActivityLog[]>(KEYS.ACTIVITY_LOGS, []);
    const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        userId,
        action,
        details,
        timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    localStorage.setItem(KEYS.ACTIVITY_LOGS, JSON.stringify(logs));
  },

  getActivityLogs: (userId: string): ActivityLog[] => {
      const logs = safeGet<ActivityLog[]>(KEYS.ACTIVITY_LOGS, []);
      return logs.filter(l => l.userId === userId).slice(0, 50);
  },

  softDelete: <T extends BaseEntity & { id: string }>(key: string, id: string, userIdForLog?: string) => {
      const items = safeGet<T[]>(key, []);
      const index = items.findIndex(i => i.id === id);
      if (index >= 0) {
          items[index].deletedAt = new Date().toISOString();
          localStorage.setItem(key, JSON.stringify(items));
          if (userIdForLog) StorageService.logActivity(userIdForLog, 'DELETE_ITEM', `Deleted ${id} from ${key}`);
          return true;
      }
      return false;
  },

  createSession: (user: User): AuthSession => {
     const expiry = Date.now() + (24 * 60 * 60 * 1000);
     const token = btoa(JSON.stringify({ id: user.id, role: user.role, exp: expiry }));
     const session: AuthSession = { token, expiry, userId: user.id, role: user.role };
     localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
     StorageService.logActivity(user.id, 'LOGIN', 'Logged in');
     return session;
  },

  getSession: (): AuthSession | null => {
      const session = safeGet<AuthSession | null>(KEYS.SESSION, null);
      if (!session || Date.now() > session.expiry) {
          localStorage.removeItem(KEYS.SESSION);
          return null;
      }
      return session;
  },

  clearSession: (userId?: string) => {
      if (userId) StorageService.logActivity(userId, 'LOGIN', 'Logged out');
      localStorage.removeItem(KEYS.SESSION);
  },

  getUsers: () => safeGet<User[]>(KEYS.USERS, MOCK_USERS).filter(u => !u.deletedAt),
  
  saveUser: (user: User) => {
    const users = safeGet<User[]>(KEYS.USERS, MOCK_USERS);
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) users[index] = { ...users[index], ...user, updatedAt: new Date().toISOString() };
    else users.push({ ...user, createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },

  findUser: (email: string) => StorageService.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()),
  getUserById: (id: string) => StorageService.getUsers().find(u => u.id === id),

  getFabrics: () => safeGet<Fabric[]>(KEYS.FABRICS, []).filter(f => !f.deletedAt),

  addFabric: (fabric: Fabric) => {
    const fabrics = safeGet<Fabric[]>(KEYS.FABRICS, []);
    fabrics.unshift({ ...fabric, createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.FABRICS, JSON.stringify(fabrics));
    return fabrics;
  },

  updateFabric: (fabric: Fabric) => {
    const fabrics = safeGet<Fabric[]>(KEYS.FABRICS, []);
    const index = fabrics.findIndex(f => f.id === fabric.id);
    if (index >= 0) {
        fabrics[index] = { ...fabrics[index], ...fabric, updatedAt: new Date().toISOString() };
        localStorage.setItem(KEYS.FABRICS, JSON.stringify(fabrics));
    }
    return fabrics;
  },

  deleteFabric: (id: string, userId: string) => {
      StorageService.softDelete(KEYS.FABRICS, id, userId);
  },

  getOrders: (userId?: string) => {
    const orders = safeGet<Order[]>(KEYS.ORDERS, []).filter(o => !o.deletedAt);
    return userId ? orders.filter(o => o.userId === userId) : orders;
  },

  getSellerOrders: (sellerId: string): Order[] => {
    const fabrics = StorageService.getFabrics().filter(f => f.sellerId === sellerId);
    const fabricIds = new Set(fabrics.map(f => f.id));
    const allOrders = StorageService.getOrders();
    
    return allOrders.filter(order => 
        order.items.some(item => fabricIds.has(item.fabricId))
    );
  },

  addOrder: (order: Order) => {
    const orders = safeGet<Order[]>(KEYS.ORDERS, []);
    orders.unshift({ ...order, createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },

  updateOrderStatus: (orderId: string, status: Order['status']) => {
      const orders = safeGet<Order[]>(KEYS.ORDERS, []);
      const index = orders.findIndex(o => o.id === orderId);
      if (index >= 0) {
          orders[index].status = status;
          orders[index].updatedAt = new Date().toISOString();
          localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
      }
      return orders;
  },

  getJobs: () => safeGet<TailorJob[]>(KEYS.JOBS, []).filter(j => !j.deletedAt),
  addJob: (job: TailorJob) => {
    const jobs = safeGet<TailorJob[]>(KEYS.JOBS, []);
    jobs.unshift({ ...job, createdAt: new Date().toISOString() });
    localStorage.setItem(KEYS.JOBS, JSON.stringify(jobs));
  },
  updateJobStatus: (jobId: string, status: TailorJob['status']) => {
      const jobs = safeGet<TailorJob[]>(KEYS.JOBS, []);
      const updated = jobs.map(j => j.id === jobId ? { ...j, status, updatedAt: new Date().toISOString() } : j);
      localStorage.setItem(KEYS.JOBS, JSON.stringify(updated));
  },

  getMeasurements: (userId: string) => safeGet<SavedMeasurement[]>(KEYS.MEASUREMENTS, []).filter(m => m.userId === userId && !m.deletedAt),
  deleteMeasurement: (id: string, userId: string) => StorageService.softDelete(KEYS.MEASUREMENTS, id, userId),

  getMessages: (userId: string) => safeGet<Message[]>(KEYS.MESSAGES, []).filter(m => (m.senderId === userId || m.receiverId === userId) && !m.deletedAt).sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()),
  sendMessage: (message: Message) => {
    const messages = safeGet<Message[]>(KEYS.MESSAGES, []);
    messages.push(message);
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
  },

  // Template Management
  getAvailableTemplates: () => safeGet<ModelTemplate[]>(KEYS.TEMPLATES, MOCK_MODEL_TEMPLATES), // Now reads from storage
  
  addTemplate: (template: ModelTemplate) => {
      const templates = safeGet<ModelTemplate[]>(KEYS.TEMPLATES, MOCK_MODEL_TEMPLATES);
      templates.unshift(template);
      localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
  },
  
  updateTemplate: (template: ModelTemplate) => {
      const templates = safeGet<ModelTemplate[]>(KEYS.TEMPLATES, MOCK_MODEL_TEMPLATES);
      const index = templates.findIndex(t => t.id === template.id);
      if (index >= 0) {
          templates[index] = template;
          localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
      }
  },
  
  deleteTemplate: (id: string) => {
      const templates = safeGet<ModelTemplate[]>(KEYS.TEMPLATES, MOCK_MODEL_TEMPLATES);
      const filtered = templates.filter(t => t.id !== id);
      localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(filtered));
  },

  getAllSavedModels: () => safeGet<SavedModel[]>(KEYS.SAVED_MODELS, []).filter(m => !m.deletedAt),
  
  getUserModels: (userId: string) => safeGet<SavedModel[]>(KEYS.SAVED_MODELS, []).filter(m => m.userId === userId && !m.deletedAt),
  
  saveModelToCollection: (savedModel: SavedModel) => {
    const models = safeGet<SavedModel[]>(KEYS.SAVED_MODELS, []);
    if (!models.some(m => m.userId === savedModel.userId && m.templateId === savedModel.templateId && !m.deletedAt)) {
        models.push({ ...savedModel, createdAt: new Date().toISOString() });
        localStorage.setItem(KEYS.SAVED_MODELS, JSON.stringify(models));
    }
  },

  getFavorites: (userId: string) => safeGet<Favorite[]>(KEYS.FAVORITES, []).filter(f => f.userId === userId && !f.deletedAt),
  isFavorite: (userId: string, itemId: string) => safeGet<Favorite[]>(KEYS.FAVORITES, []).some(f => f.userId === userId && f.itemId === itemId && !f.deletedAt),
  toggleFavorite: (userId: string, itemId: string, itemType: 'fabric' | 'tailor') => {
    let favs = safeGet<Favorite[]>(KEYS.FAVORITES, []);
    const idx = favs.findIndex(f => f.userId === userId && f.itemId === itemId);
    if (idx >= 0) {
        if (favs[idx].deletedAt) favs[idx].deletedAt = null;
        else favs[idx].deletedAt = new Date().toISOString();
    } else {
        favs.push({ id: `fav-${Date.now()}`, userId, itemId, itemType, dateAdded: new Date().toISOString(), createdAt: new Date().toISOString() });
    }
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(favs));
  }
};
