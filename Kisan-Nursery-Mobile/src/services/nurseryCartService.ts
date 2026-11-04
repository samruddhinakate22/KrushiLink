import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NurseryCartItem {
  id: string | number;
  crop_id: number;
  nursery_id: string;
  nursery_name: string;
  name: string;
  name_mr: string;
  sub_name: string;
  variety: string;
  category: string;
  tray_cavity: number; // e.g. 104
  trays: number; // e.g. 10
  seedlings_per_tray: number; // e.g. 104
  total_seedlings: number; // trays * seedlings_per_tray
  price_per_seedling: number; // e.g. 0.90
  price_per_tray: number; // e.g. 93.60
  line_total: number; // trays * price_per_tray
  token_advance: number; // line_total * 0.2
  image_url: string;
  age_info: string;
}

const STORAGE_KEY = '@krushilink_nursery_cart_v1';

const INITIAL_ITEMS: NurseryCartItem[] = [
  {
    id: 'item-tomato-abhinav-101',
    crop_id: 101,
    nursery_id: 'sahyadri-hitech-nursery',
    nursery_name: 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका',
    name: 'Tomato - Abhinav F1',
    name_mr: 'टोमॅटो - अभिनव F1',
    sub_name: 'Abhinav Hybrid Tomato (Seminis / Bayer Seeds) • प्रो-ट्रे',
    variety: 'Abhinav F1',
    category: 'Vegetable',
    tray_cavity: 104,
    trays: 10,
    seedlings_per_tray: 104,
    total_seedlings: 1040,
    price_per_seedling: 0.90,
    price_per_tray: 93.60,
    line_total: 936.00,
    token_advance: 187.20,
    image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d69102353',
    age_info: '२२ दिवस जुनी रोपे (लागवडीस सज्ज)',
  },
  {
    id: 'item-chilli-teja4-102',
    crop_id: 102,
    nursery_id: 'sahyadri-hitech-nursery',
    nursery_name: 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका',
    name: 'Chilli - Syngenta Teja-4',
    name_mr: 'मिरची - सिंजेंटा तेजा-४',
    sub_name: 'Teja-4 Chili Seedlings (Syngenta Seeds) • प्रो-ट्रे',
    variety: 'Teja-4',
    category: 'Vegetable',
    tray_cavity: 104,
    trays: 5,
    seedlings_per_tray: 104,
    total_seedlings: 520,
    price_per_seedling: 1.10,
    price_per_tray: 114.40,
    line_total: 572.00,
    token_advance: 114.40,
    image_url: 'https://images.unsplash.com/photo-1588644525273-f37b60d78512',
    age_info: '२४ दिवस • चुरडा-मुरडा प्रतिकारक',
  },
];

type Listener = (items: NurseryCartItem[]) => void;

class NurseryCartManager {
  private items: NurseryCartItem[] = [];
  private listeners: Listener[] = [];
  private fulfillmentOption: 'pickup' | 'delivery' = 'pickup';
  private isLoaded: boolean = false;

  constructor() {
    this.loadFromStorage();
  }

  private async loadFromStorage() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.items = JSON.parse(stored);
      } else {
        this.items = [...INITIAL_ITEMS];
        await this.saveToStorage();
      }
    } catch {
      this.items = [...INITIAL_ITEMS];
    } finally {
      this.isLoaded = true;
      this.notify();
    }
  }

  private async saveToStorage() {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Failed to save nursery cart', e);
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    if (this.isLoaded) {
      listener(this.items);
    }
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l(this.items));
  }

  public getItems(): NurseryCartItem[] {
    return this.items;
  }

  public getFulfillmentOption(): 'pickup' | 'delivery' {
    return this.fulfillmentOption;
  }

  public setFulfillmentOption(opt: 'pickup' | 'delivery') {
    this.fulfillmentOption = opt;
    this.notify();
  }

  public updateTrays(id: string | number, newTrays: number) {
    if (newTrays <= 0) {
      this.removeItem(id);
      return;
    }
    this.items = this.items.map((item) => {
      if (item.id === id) {
        const total_seedlings = newTrays * item.seedlings_per_tray;
        const line_total = Number((newTrays * item.price_per_tray).toFixed(2));
        const token_advance = Number((line_total * 0.2).toFixed(2));
        return {
          ...item,
          trays: newTrays,
          total_seedlings,
          line_total,
          token_advance,
        };
      }
      return item;
    });
    this.saveToStorage();
    this.notify();
  }

  public removeItem(id: string | number) {
    this.items = this.items.filter((i) => i.id !== id);
    this.saveToStorage();
    this.notify();
  }

  public clearCart() {
    this.items = [];
    this.saveToStorage();
    this.notify();
  }

  public resetToSample() {
    this.items = [...INITIAL_ITEMS];
    this.saveToStorage();
    this.notify();
  }

  public addItem(item: Partial<NurseryCartItem> & { name: string; name_mr: string; price_per_seedling: number; trays: number }) {
    const existingIndex = this.items.findIndex(
      (i) => i.name === item.name || (item.crop_id && i.crop_id === item.crop_id)
    );

    const seedlings_per_tray = item.seedlings_per_tray || item.tray_cavity || 104;
    const tray_cavity = item.tray_cavity || 104;
    const price_per_tray = item.price_per_tray || Number((item.price_per_seedling * seedlings_per_tray).toFixed(2));
    const trays = item.trays || 5;

    if (existingIndex >= 0) {
      const existing = this.items[existingIndex];
      const updatedTrays = existing.trays + trays;
      this.updateTrays(existing.id, updatedTrays);
    } else {
      const total_seedlings = trays * seedlings_per_tray;
      const line_total = Number((trays * price_per_tray).toFixed(2));
      const token_advance = Number((line_total * 0.2).toFixed(2));

      const newItem: NurseryCartItem = {
        id: item.id || `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        crop_id: item.crop_id || 101,
        nursery_id: item.nursery_id || 'sahyadri-hitech-nursery',
        nursery_name: item.nursery_name || 'सह्याद्री हाय-टेक ॲग्रो रोपवाटिका',
        name: item.name,
        name_mr: item.name_mr,
        sub_name: item.sub_name || `${item.name_mr} • प्रो-ट्रे`,
        variety: item.variety || 'Certified Hybrid',
        category: item.category || 'Vegetable',
        tray_cavity,
        trays,
        seedlings_per_tray,
        total_seedlings,
        price_per_seedling: item.price_per_seedling,
        price_per_tray,
        line_total,
        token_advance,
        image_url: item.image_url || 'https://images.unsplash.com/photo-1592417817098-8f3d69102353',
        age_info: item.age_info || '२२ दिवस जुनी रोपे (लागवडीस सज्ज)',
      };

      this.items = [...this.items, newItem];
      this.saveToStorage();
      this.notify();
    }
  }

  public getSummary() {
    const totalTrays = this.items.reduce((sum, item) => sum + item.trays, 0);
    const totalSeedlings = this.items.reduce((sum, item) => sum + item.total_seedlings, 0);
    const subtotal = Number(this.items.reduce((sum, item) => sum + item.line_total, 0).toFixed(2));
    const trayDeposit = totalTrays * 20; // ₹20 per tray refundable
    const deliveryFee = this.fulfillmentOption === 'delivery' ? 500 : 0;
    const totalOrderValue = Number((subtotal + trayDeposit + deliveryFee).toFixed(2));
    const tokenAdvance = Number((totalOrderValue * 0.2).toFixed(2));
    const balanceDue = Number((totalOrderValue - tokenAdvance).toFixed(2));

    return {
      totalTrays,
      totalSeedlings,
      subtotal,
      trayDeposit,
      deliveryFee,
      totalOrderValue,
      tokenAdvance,
      balanceDue,
      itemCount: this.items.length,
    };
  }
}

export const nurseryCart = new NurseryCartManager();

