'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { CartItem, CartMap, PaymentCartStatusEnum, ProductCartContextType } from '../types/cart';
import { Product } from '../types/product';
import { OrderInput, OrderWithRelations } from '../types/order';

const CartContext = createContext<ProductCartContextType | undefined>(undefined);

// Custom hook
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

// Provider
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cartMap, setCartMap] = useState<CartMap>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('multiCart');
      return stored ? JSON.parse(stored) : {};
    }
    return {};
  });

  const [activeCartId, setActiveCartId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('activeCartId') || '';
    }
    return '';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('multiCart', JSON.stringify(cartMap));
    }
  }, [cartMap]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('activeCartId', activeCartId);
    }
  }, [activeCartId]);

  const addToCart = useCallback(
    (product: Product, sizeId: string, quantityToAdd: number = 1, price: number | null = null) => {
      if (!activeCartId) return;

      setCartMap((prevMap) => {
        const cartEntry = prevMap[activeCartId] || {
          items: [],
          isPayment: 'start',
        };
        const cart = cartEntry?.items || [];
        const existingItem = cart.find((item) => item.productId === product?.id && item.sizeId === sizeId);

        const updatedCart = existingItem
          ? cart.map((item) =>
              item.productId === product?.id && item.sizeId === sizeId
                ? {
                    ...item,
                    quantity: item.quantity + quantityToAdd,
                    price: item.price ?? 0,
                  }
                : item
            )
          : [
              ...cart,
              {
                productId: product?.id as string,
                sizeId,
                quantity: quantityToAdd,
                price,
                product: product,
              },
            ];

        return {
          ...prevMap,
          [activeCartId]: {
            ...cartEntry,
            items: updatedCart,
          },
        };
      });
    },
    [activeCartId]
  );

  const updateFormData = useCallback((cartId: string, formData: OrderInput) => {
    setCartMap((prevMap) => {
      const cartEntry = prevMap[cartId];
      if (!cartEntry) return prevMap;

      return {
        ...prevMap,
        [cartId]: {
          ...cartEntry,
          formData,
        },
      };
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: string, sizeId: string, quantity: number) => {
      if (!activeCartId) return;
      setCartMap((prevMap) => {
        const cartEntry = prevMap[activeCartId];
        if (!cartEntry) return prevMap;

        const cart = cartEntry.items;
        const updatedCart =
          quantity <= 0
            ? cart.filter((item) => !(item.productId === productId && item.sizeId === sizeId))
            : cart.map((item) =>
                item.productId === productId && item.sizeId === sizeId ? { ...item, quantity } : item
              );

        return {
          ...prevMap,
          [activeCartId]: {
            ...cartEntry,
            items: updatedCart,
          },
        };
      });
    },
    [activeCartId]
  );

  const isInCart = useCallback(
    (productId: string, sizeId: string) => {
      if (!activeCartId) return false;
      const cart = cartMap[activeCartId]?.items || [];
      return cart.some((item) => item.productId === productId && item.sizeId === sizeId);
    },
    [activeCartId, cartMap]
  );

  const getItemQuantity = useCallback(
    (productId: string, sizeId: string) => {
      if (!activeCartId) return 0;
      const cart = cartMap[activeCartId]?.items || [];
      const item = cart.find((item) => item.productId === productId && item.sizeId === sizeId);
      return item ? item.quantity : 0;
    },
    [activeCartId, cartMap]
  );

  const getCartTotal = useCallback(
    (products: Product[]) => {
      if (!activeCartId) return 0;
      const cart = cartMap[activeCartId]?.items || [];
      return cart.reduce((total, item) => {
        const product = products.find((p) => p.id === item.productId);
        const unitPrice =
          item.price ?? (product ? (cartMap[activeCartId]?.items ? product.rentalPrice : product.salePrice) : 0);
        return total + unitPrice * item.quantity;
      }, 0);
    },
    [activeCartId, cartMap]
  );

  const getCartIsPayment = useCallback((id: string) => {
    const status = cartMap[id]?.isPayment || [];
    return status;
  }, [activeCartId, cartMap]);

  const clearCart = useCallback(() => {
    if (!activeCartId) return;

    setCartMap((prevMap) => {
      const newMap = { ...prevMap };
      const cartIds = Object.keys(prevMap);
      const currentIndex = cartIds.indexOf(activeCartId);

      delete newMap[activeCartId];

      const newCartIds = Object.keys(newMap);

      if (newCartIds.length > 0) {
        const newIndex = currentIndex > 0 ? currentIndex - 1 : 0;
        const fallbackCartId = newCartIds[newIndex] || newCartIds[0];
        setActiveCartId(fallbackCartId);
      } else {
        setActiveCartId('');
      }

      return newMap;
    });
  }, [activeCartId]);

  const initializeCartItems = useCallback(
    (orderId: string, itemsFromAPI: { productVersionId: string; quantity: number; sizeId: string }[]) => {
      const convertedItems: CartItem[] = itemsFromAPI.map((item) => ({
        productId: item.productVersionId,
        quantity: item.quantity,
        sizeId: item.sizeId,
      }));

      setCartMap((prevMap) => ({
        ...prevMap,
        [orderId]: {
          items: convertedItems,
          isPayment: 'start' as PaymentCartStatusEnum,
        },
      }));
    },
    []
  );

  const switchCart = useCallback((orderId: string) => {
    setActiveCartId(orderId);
  }, []);

  const createNewCart = useCallback(() => {
    const cartCount = Object.keys(cartMap).length;
    if (cartCount >= 5) return;
    const allIds = Array.from({ length: 100 }, (_, i) => `GH${i.toString().padStart(2, '0')}`);
    const unusedIds = allIds.filter((id) => !cartMap.hasOwnProperty(id));
    if (unusedIds.length === 0) return;
    const randomIndex = Math.floor(Math.random() * unusedIds.length);
    const newId = unusedIds[randomIndex];

    const newMap = {
      ...cartMap,
      [newId]: {
        items: [],
        isPayment: 'start' as PaymentCartStatusEnum,
      },
    };

    setCartMap(newMap);
    setActiveCartId(newId);
  }, [cartMap]);

  const createNewCartWithOrder = useCallback(
    (order: OrderWithRelations) => {
      // const cartCount = Object.keys(cartMap).length;
      // if (cartCount >= 5) return;
      const existCart = Object.keys(cartMap).find((id) => {
        const cart = cartMap[id];
        if (cart?.formData?.id !== order.id) return false;
        return true;
      })
      if (existCart) {
        setActiveCartId(existCart);
        return;
      }
      const allIds = Array.from({ length: 100 }, (_, i) => `GH${i.toString().padStart(2, '0')}`);
      const unusedIds = allIds.filter((id) => !cartMap.hasOwnProperty(id));
      if (unusedIds.length === 0) return;
      const randomIndex = Math.floor(Math.random() * unusedIds.length);
      const newId = unusedIds[randomIndex];

      const convertItems = (order.OrderItems || []).map((item) => ({
        product: item.Product,
        productId: item.productId,
        sizeId: item.sizeId,
        quantity: item.quantity,
        price: item.price,
        id: item.id,
      }));

      setCartMap((prevMap) => {
        return {
          ...prevMap,
          [newId]: {
            isPayment: PaymentCartStatusEnum.Update_Order,
            items: convertItems,
            formData: order as OrderInput,
          },
        };
      });

      setActiveCartId(newId);
    },
    [cartMap]
  );

  const updateCartStatus = useCallback((cartId: string, status: PaymentCartStatusEnum) => {
    setCartMap((prevMap) => {
      if (!prevMap[cartId]) return prevMap;

      return {
        ...prevMap,
        [cartId]: {
          ...prevMap[cartId],
          isPayment: status,
        },
      };
    });
  }, []);
  const removeItemsFromAllCarts = useCallback((items: { productId: string; sizeId?: string }[]) => {
    setCartMap((prevMap) => {
      const updatedMap: CartMap = {};

      for (const cartId in prevMap) {
        const cart = prevMap[cartId];
        const newItems = cart.items.filter((item) => {
          return !items.some((remove) => {
            if (remove.sizeId) {
              return remove.productId === item.productId && remove.sizeId === item.sizeId;
            }
            return remove.productId === item.productId;
          });
        });

        updatedMap[cartId] = {
          ...cart,
          items: newItems,
        };
      }

      return updatedMap;
    });
  }, []);

  const updateSize = useCallback(
    (productId: string, oldsizeId: string, newsizeId: string) => {
      if (!activeCartId) return;

      setCartMap((prevMap) => {
        const cartEntry = prevMap[activeCartId];
        if (!cartEntry) return prevMap;

        const cart = cartEntry.items;
        const oldItem = cart.find((item) => item.productId === productId && item.sizeId === oldsizeId);
        if (!oldItem) return prevMap;

        const existingNewItem = cart.find((item) => item.productId === productId && item.sizeId === newsizeId);

        let updatedCart: CartItem[];

        if (existingNewItem) {
          updatedCart = cart
            .filter((item) => !(item.productId === productId && item.sizeId === oldsizeId))
            .map((item) =>
              item.productId === productId && item.sizeId === newsizeId
                ? { ...item, quantity: item.quantity + oldItem.quantity }
                : item
            );
        } else {
          updatedCart = cart.map((item) =>
            item.productId === productId && item.sizeId === oldsizeId ? { ...item, sizeId: newsizeId } : item
          );
        }

        return {
          ...prevMap,
          [activeCartId]: {
            ...cartEntry,
            items: updatedCart,
          },
        };
      });
    },
    [activeCartId]
  );

  const updateItemPrice = useCallback(
    (productId: string, sizeId: string, price: number) => {
      if (!activeCartId) return;

      setCartMap((prevMap) => {
        const cartEntry = prevMap[activeCartId];
        if (!cartEntry) return prevMap;

        const updatedCart = cartEntry.items.map((item) =>
          item.productId === productId && item.sizeId === sizeId ? { ...item, price } : item
        );

        return {
          ...prevMap,
          [activeCartId]: {
            ...cartEntry,
            items: updatedCart,
          },
        };
      });
    },
    [activeCartId]
  );

  const updateOrderId = useCallback((cartId: string, orderId: string) => {
    setCartMap((prevMap) => {
      const cartEntry = prevMap[cartId];
      if (!cartEntry) return prevMap;

      return {
        ...prevMap,
        [cartId]: {
          ...cartEntry,
          idOrder: orderId,
        },
      };
    });
  }, []);
  const idOrder = cartMap[activeCartId]?.idOrder;

  useEffect(() => {
    if (Object.keys(cartMap).length === 0) {
      createNewCart();
    }
  }, [cartMap, createNewCart]);

  const value: ProductCartContextType = {
    cartItems: cartMap[activeCartId]?.items || [],
    addToCart,
    createNewCartWithOrder,
    updateQuantity,
    isInCart,
    getItemQuantity,
    getCartTotal,
    clearCart,
    initializeCartItems,
    activeCartId,
    switchCart,
    createNewCart,
    allCartIds: Object.keys(cartMap),
    updateCartStatus,
    cartStatus: cartMap[activeCartId]?.isPayment || 'start',
    updateFormData,
    formData: cartMap[activeCartId]?.formData,
    cartMap,
    updateSize,
    removeItemsFromAllCarts,
    updateOrderId,
    idOrder,
    updateItemPrice,
    getCartIsPayment,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
