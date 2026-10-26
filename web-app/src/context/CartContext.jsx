import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

// Storage keys
const GUEST_CART_KEY = 'krushilink_guest_cart';
const GUEST_COUPON_KEY = 'krushilink_guest_coupon';

const getUserCartKey = (userId) => `krushilink_cart_user_${userId}`;
const getUserCouponKey = (userId) => `krushilink_coupon_user_${userId}`;

const getCartFromStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn(`Failed to read cart key ${key}:`, err);
    return [];
  }
};

const saveCartToStorage = (key, items) => {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch (err) {
    console.warn(`Failed to save cart key ${key}:`, err);
  }
};

const getCouponFromStorage = (key) => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return { code: null, discount: 0 };
    const parsed = JSON.parse(saved);
    return parsed && typeof parsed === 'object' ? parsed : { code: null, discount: 0 };
  } catch {
    return { code: null, discount: 0 };
  }
};

const saveCouponToStorage = (key, couponData) => {
  try {
    localStorage.setItem(key, JSON.stringify(couponData));
  } catch (err) {
    console.warn(`Failed to save coupon key ${key}:`, err);
  }
};

/**
 * Explicit Cart Merge Policy on Login:
 * 1. Read guest items from GUEST_CART_KEY.
 * 2. Read authenticated user's existing items from getUserCartKey(userId).
 * 3. For each guest item:
 *    - If already present in user cart (matching id, crop_id, or name + shop_id):
 *      Combine the quantities: userItem.quantity += guestItem.quantity.
 *    - If not present:
 *      Append the guest item to user cart.
 * 4. Save merged cart into getUserCartKey(userId).
 * 5. Clear GUEST_CART_KEY so guest cart does not retain merged items.
 * 6. Transfer guest coupon if user does not already have an active coupon.
 * 7. Set state to merged cart.
 */
function mergeGuestCartIntoUser(userId) {
  const guestItems = getCartFromStorage(GUEST_CART_KEY);
  const userKey = getUserCartKey(userId);
  const userItems = getCartFromStorage(userKey);

  if (guestItems.length === 0) {
    return userItems;
  }

  const merged = [...userItems];
  for (const gItem of guestItems) {
    const idx = merged.findIndex(
      (m) =>
        m.id === gItem.id ||
        (m.crop_id && gItem.crop_id && m.crop_id === gItem.crop_id) ||
        (m.name === gItem.name && (m.shop_id || m.nursery_id) === (gItem.shop_id || gItem.nursery_id))
    );
    if (idx > -1) {
      merged[idx] = {
        ...merged[idx],
        quantity: (merged[idx].quantity || 1) + (gItem.quantity || 1),
      };
    } else {
      merged.push({ ...gItem });
    }
  }

  saveCartToStorage(userKey, merged);
  saveCartToStorage(GUEST_CART_KEY, []); // Cleanly clear guest cart after merge

  // Merge coupons if applicable
  const guestCoupon = getCouponFromStorage(GUEST_COUPON_KEY);
  const userCoupon = getCouponFromStorage(getUserCouponKey(userId));
  if (guestCoupon.code && !userCoupon.code) {
    saveCouponToStorage(getUserCouponKey(userId), guestCoupon);
  }
  saveCouponToStorage(GUEST_COUPON_KEY, { code: null, discount: 0 });

  return merged;
}

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  // Determine initial cart based on whether a user session already exists
  const [cartItems, setCartItems] = useState(() => {
    if (user?.id) {
      return getCartFromStorage(getUserCartKey(user.id));
    }
    return getCartFromStorage(GUEST_CART_KEY);
  });

  const [couponCode, setCouponCode] = useState(() => {
    const initialKey = user?.id ? getUserCouponKey(user.id) : GUEST_COUPON_KEY;
    const c = getCouponFromStorage(initialKey);
    return c.code || null;
  });

  const [couponDiscount, setCouponDiscount] = useState(() => {
    const initialKey = user?.id ? getUserCouponKey(user.id) : GUEST_COUPON_KEY;
    const c = getCouponFromStorage(initialKey);
    return c.discount || 0;
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [priceLockSeconds, setPriceLockSeconds] = useState(900);

  // Track the previous user ID to handle transitions:
  // - Guest -> User (Login / Merge)
  // - User -> Guest (Logout / Isolate)
  // - User A -> User B (Switch User / Isolate)
  const prevUserIdRef = useRef(user?.id || null);

  useEffect(() => {
    const prevUserId = prevUserIdRef.current;
    const currentUserId = user?.id || null;

    if (prevUserId === currentUserId) {
      return;
    }

    if (!prevUserId && currentUserId) {
      // TRANSITION: Guest -> Logged In
      // Apply explicit merge policy:
      const merged = mergeGuestCartIntoUser(currentUserId);
      setCartItems(merged);
      const userCoupon = getCouponFromStorage(getUserCouponKey(currentUserId));
      setCouponCode(userCoupon.code);
      setCouponDiscount(userCoupon.discount);
    } else if (prevUserId && !currentUserId) {
      // TRANSITION: Logged In -> Logout (Guest)
      // Do NOT expose previous user's cart to guest!
      // Switch active cart state to guest cart (which starts clean []):
      const guestItems = getCartFromStorage(GUEST_CART_KEY);
      setCartItems(guestItems);
      const guestCoupon = getCouponFromStorage(GUEST_COUPON_KEY);
      setCouponCode(guestCoupon.code);
      setCouponDiscount(guestCoupon.discount);
    } else if (prevUserId && currentUserId && prevUserId !== currentUserId) {
      // TRANSITION: User A -> User B
      // Load User B's cart strictly from User B's isolated key
      const userBItems = getCartFromStorage(getUserCartKey(currentUserId));
      setCartItems(userBItems);
      const userBCoupon = getCouponFromStorage(getUserCouponKey(currentUserId));
      setCouponCode(userBCoupon.code);
      setCouponDiscount(userBCoupon.discount);
    }

    prevUserIdRef.current = currentUserId;
  }, [user?.id]);

  // Sync current cartItems to active storage key
  useEffect(() => {
    const activeKey = user?.id ? getUserCartKey(user.id) : GUEST_CART_KEY;
    saveCartToStorage(activeKey, cartItems);
  }, [cartItems, user?.id]);

  // Sync coupon to active storage key
  useEffect(() => {
    const activeCouponKey = user?.id ? getUserCouponKey(user.id) : GUEST_COUPON_KEY;
    saveCouponToStorage(activeCouponKey, { code: couponCode, discount: couponDiscount });
  }, [couponCode, couponDiscount, user?.id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPriceLockSeconds((prev) => (prev > 0 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (product) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === product.id || (product.crop_id && i.crop_id === product.crop_id) || i.name === product.name
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + (product.quantity || 1),
        };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id || `cart-${Date.now()}`,
          crop_id: product.crop_id || product.id,
          name: product.name,
          name_mr: product.name_mr || product.name,
          variety: product.variety || product.name,
          shop_id: product.nursery_id || product.shop_id || '1',
          shop_name: product.nursery_name || product.shop_name || 'Certified Agro Center',
          price: product.price_per_plant || product.price || 100,
          original_price: product.price_per_plant
            ? Math.round(product.price_per_plant * 1.15)
            : product.original_price || 120,
          subsidy_amount: product.subsidy_amount || 0,
          quantity: product.quantity || 1,
          available_stock: product.available_quantity || product.stock || 500,
          in_stock: true,
          image_url:
            product.image_url ||
            'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
        },
      ];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const applyCoupon = (code) => {
    if (!code) return false;
    const clean = code.trim().toUpperCase();
    if (clean === 'KISANKARIP24') {
      setCouponCode('KISANKARIP24');
      setCouponDiscount(50);
      return true;
    } else if (clean === 'FARMER2025') {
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
    const activeKey = user?.id ? getUserCartKey(user.id) : GUEST_CART_KEY;
    saveCartToStorage(activeKey, []);
  };

  const totalCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
  const subsidyDiscount = cartItems.reduce((acc, curr) => acc + (curr.subsidy_amount || 0) * curr.quantity, 0);
  const promoDiscount = couponCode ? couponDiscount : 0;
  const totalDiscount = subsidyDiscount + promoDiscount;
  const deliveryFee = 0;
  const totalPayable = Math.max(0, subtotal - totalDiscount + deliveryFee);
  const totalSavings =
    totalDiscount +
    cartItems.reduce((acc, c) => acc + Math.max(0, (c.original_price || c.price) - c.price) * c.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        priceLockSeconds,
        couponCode,
        couponDiscount,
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
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
