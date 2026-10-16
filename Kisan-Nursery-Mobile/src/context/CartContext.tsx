import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface CartProduct {
  id: string | number;
  name: string;
  name_mr?: string;
  brand?: string;
  pack_size: string;
  shop_id?: string;
  shop_name: string;
  shop_subtitle?: string;
  price: number;
  original_price: number;
  subsidy_amount?: number;
  quantity: number;
  max_quantity?: number;
  in_stock: boolean;
  stock_warning?: string;
  badge_text?: string;
  image_url: string;
}

interface CartContextType {
  cartItems: CartProduct[];
  savedForLaterItems: CartProduct[];
  couponCode: string | null;
  couponDiscount: number;
  priceLockSeconds: number;
  totalCount: number;
  subtotal: number;
  subsidyDiscount: number;
  promoDiscount: number;
  totalDiscount: number;
  deliveryFee: number;
  totalPayable: number;
  totalSavings: number;
  addToCart: (product: Partial<CartProduct> & { name: string; price: number }) => void;
  removeFromCart: (id: string | number) => void;
  updateQuantity: (id: string | number, delta: number) => void;
  saveForLater: (id: string | number) => void;
  moveToCart: (id: string | number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const INITIAL_CART_ITEMS: CartProduct[] = [
  {
    id: 'prod-mahyco-cotton-450g',
    name: 'Mahyco Bollgard II Cotton Seeds 450g',
    name_mr: 'माहिको बोलगार्ड II कपाशी बियाणे ४५० ग्रॅम',
    brand: 'MAHYCO',
    pack_size: '450g Pack (Standard Acre Dose)',
    shop_id: 'patil-krushi-seva-kendra',
    shop_name: 'Patil Krushi Seva Kendra',
    shop_subtitle: 'MahaAgri Verified • APMC Market',
    price: 850,
    original_price: 950,
    subsidy_amount: 100,
    quantity: 1,
    max_quantity: 10,
    in_stock: true,
    stock_warning: '',
    badge_text: 'BT-COTTON',
    image_url: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'prod-iffco-nano-dap-500ml',
    name: 'IFFCO Nano DAP Liquid 500ml',
    name_mr: 'इफको नॅनो डीएपी द्रव ५०० मि.ली.',
    brand: 'IFFCO',
    pack_size: '500ml Bottle (Equivalent to 1 Bag DAP)',
    shop_id: 'patil-krushi-seva-kendra',
    shop_name: 'Patil Krushi Seva Kendra',
    shop_subtitle: 'Direct Dealer Hub • Niphad',
    price: 600,
    original_price: 650,
    subsidy_amount: 0,
    quantity: 1,
    max_quantity: 10,
    in_stock: true,
    stock_warning: 'Only 3 left in stock (मर्यादित साठा)',
    badge_text: 'NANO-TECH',
    image_url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
  },
];

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartProduct[]>(INITIAL_CART_ITEMS);
  const [savedForLaterItems, setSavedForLaterItems] = useState<CartProduct[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>('KISANKARIP24');
  const [couponDiscount, setCouponDiscount] = useState<number>(50);
  const [priceLockSeconds, setPriceLockSeconds] = useState<number>(864); // 14 min 24 sec

  // Real-time ticking countdown for the 15-minute price lock banner
  useEffect(() => {
    const timer = setInterval(() => {
      setPriceLockSeconds((prev) => (prev > 0 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (product: Partial<CartProduct> & { name: string; price: number }) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.id === product.id || (i.name === product.name && i.pack_size === product.pack_size)
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const currentQty = updated[existingIndex].quantity;
        const maxQ = updated[existingIndex].max_quantity || 10;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(currentQty + (product.quantity || 1), maxQ),
        };
        return updated;
      } else {
        const newItem: CartProduct = {
          id: product.id || `cart-${Date.now()}`,
          name: product.name,
          name_mr: product.name_mr || product.name,
          brand: product.brand || 'KrushiLink',
          pack_size: product.pack_size || 'Standard Pack',
          shop_id: product.shop_id || 'patil-krushi-seva-kendra',
          shop_name: product.shop_name || 'Patil Krushi Seva Kendra',
          shop_subtitle: product.shop_subtitle || 'APMC Market, Niphad',
          price: product.price,
          original_price: product.original_price || Math.round(product.price * 1.15),
          subsidy_amount: product.subsidy_amount || 0,
          quantity: product.quantity || 1,
          max_quantity: product.max_quantity || 10,
          in_stock: product.in_stock !== undefined ? product.in_stock : true,
          stock_warning: product.stock_warning || '',
          badge_text: product.badge_text || 'GENUINE',
          image_url:
            product.image_url ||
            'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=600&q=80',
        };
        return [...prev, newItem];
      }
    });
  };

  const removeFromCart = (id: string | number) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string | number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            const maxQ = item.max_quantity || 10;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(nextQty, maxQ) };
          }
          return item;
        })
        .filter((item): item is CartProduct => item !== null)
    );
  };

  const saveForLater = (id: string | number) => {
    const itemToSave = cartItems.find((i) => i.id === id);
    if (itemToSave) {
      setCartItems((prev) => prev.filter((i) => i.id !== id));
      setSavedForLaterItems((prev) => [...prev, itemToSave]);
    }
  };

  const moveToCart = (id: string | number) => {
    const itemToMove = savedForLaterItems.find((i) => i.id === id);
    if (itemToMove) {
      setSavedForLaterItems((prev) => prev.filter((i) => i.id !== id));
      setCartItems((prev) => [...prev, itemToMove]);
    }
  };

  const applyCoupon = (code: string): boolean => {
    if (code.trim().toUpperCase() === 'KISANKARIP24') {
      setCouponCode('KISANKARIP24');
      setCouponDiscount(50);
      return true;
    } else if (code.trim().toUpperCase() === 'FARMER2025') {
      setCouponCode('FARMER2025');
      setCouponDiscount(100);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode(null);
    setCouponDiscount(0);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  const subsidyDiscount = cartItems.reduce(
    (acc, curr) => acc + (curr.subsidy_amount || 0) * curr.quantity,
    0
  );
  const promoDiscount = couponCode ? couponDiscount : 0;
  const totalDiscount = subsidyDiscount + promoDiscount;
  const deliveryFee = 0; // FREE for farmers within 10km
  const totalPayable = Math.max(0, subtotal - totalDiscount + deliveryFee);

  // Total savings compared to MRP + coupon
  const mrpDiff = cartItems.reduce(
    (acc, curr) => acc + Math.max(0, curr.original_price - curr.price) * curr.quantity,
    0
  );
  const totalSavings = mrpDiff + totalDiscount;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        savedForLaterItems,
        couponCode,
        couponDiscount,
        priceLockSeconds,
        totalCount,
        subtotal,
        subsidyDiscount,
        promoDiscount,
        totalDiscount,
        deliveryFee,
        totalPayable,
        totalSavings,
        addToCart,
        removeFromCart,
        updateQuantity,
        saveForLater,
        moveToCart,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
