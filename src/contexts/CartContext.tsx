"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { Product } from '@/lib/mockData';
import { cartApi } from '@/lib/api';
import toast from 'react-hot-toast';

export interface CartItem extends Product {
    quantity: number;
    size?: string;
    cart_item_id?: number; // Backend cart item ID
}

export interface CartContextType {
    cartItems: CartItem[];
    addToCart: (product: Product, quantity?: number, sizeId?: number, sizeName?: string) => Promise<void>;
    removeFromCart: (productId: string | number, cartItemId?: number) => Promise<void>;
    updateQuantity: (productId: string | number, quantity: number, cartItemId?: number) => Promise<void>;
    clearCart: () => Promise<void>;
    totalItems: number;
    totalPrice: number;
    discountAmount: number;
    appliedCoupon: any | null;
    applyCoupon: (coupon: any) => void;
    removeCoupon: () => void;
    isLoading: boolean;
    taxAmount: number;
    gstRate: number;
    subtotal: number;
}


const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const { user, isAuthenticated, promptLogin } = useAuth();
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);


    // Fetch cart from backend on load or when user logs in
    useEffect(() => {
        if (isAuthenticated) {
            fetchCart();
        } else {
            // Option to handle guest cart (e.g. localStorage)
            setCartItems([]);
        }
    }, [isAuthenticated, user]);

    const fetchCart = async () => {
        try {
            setIsLoading(true);
            const response = await cartApi.getCart();
            if (response.success && response.data) {
                // Map backend cart format to frontend format.
                // Assuming backend returns { items: [{ id, quantity, product: {...} }] }
                const mappedItems = response.data.items.map((item: any) => ({
                    ...item.product,
                    quantity: item.quantity,
                    cart_item_id: item.id,
                    size: item.selected_size,
                    size_id: item.selected_size_id
                }));
                setCartItems(mappedItems);
            }
        } catch (error) {
            console.error("Failed to fetch cart:", error);
        } finally {
            setIsLoading(false);
        }
    };
 
    const addToCart = async (product: Product, quantity: number = 1, sizeId?: number, sizeName?: string) => {
        if (!isAuthenticated) {
            toast.error("Please login to add to cart");
            promptLogin();
            return;
        }
 
        try {
            // Optimistic update
            setCartItems(prev => {
                const existing = prev.find(item => item.id === product.id && item.size === sizeName);
                if (existing) {
                    return prev.map(item => (item.id === product.id && item.size === sizeName) ? { ...item, quantity: item.quantity + quantity } : item);
                }
                return [...prev, { ...product, quantity, size: sizeName, size_id: sizeId }];
            });
 
            const res = await cartApi.addToCart(Number(product.id), quantity, sizeId);
            if (res.success) {
                toast.success(`Added ${product.name}${sizeName ? ` (Size ${sizeName})` : ''} to bag successfully`);
                // Re-fetch to get correct item ids
                fetchCart();
            }
        } catch (error: any) {
            if (error?.message === 'Insufficient stock' || error?.message === 'Insufficient stock or product is out of stock') {
                toast.error("Max stock quantity reached");
            } else {
                toast.error(error?.message || "Failed to add to cart");
            }
            fetchCart(); // Revert on failure
        }
    };
 
    const removeFromCart = async (productId: string | number, cartItemId?: number) => {
        if (!isAuthenticated) return;
 
        const itemToRemove = cartItems.find(item => 
            cartItemId ? item.cart_item_id === cartItemId : item.id === productId
        );
        const actualCartItemId = cartItemId || itemToRemove?.cart_item_id;
 
        if (!actualCartItemId) {
            console.error("Cannot remove item: cart_item_id not found for product", productId);
            toast.error("Failed to remove item: ID missing");
            return;
        }
 
        try {
            // Optimistic update
            setCartItems(prev => {
                if (actualCartItemId) {
                    return prev.filter(item => item.cart_item_id !== actualCartItemId);
                }
                return prev.filter(item => item.id !== productId);
            });
 
            await cartApi.removeCartItem(Number(actualCartItemId));
 
        } catch (error: any) {
            toast.error(error.message || "Failed to remove item");
            fetchCart(); // Revert
        }
    };
 
    const updateQuantity = async (productId: string | number, quantity: number, cartItemId?: number) => {
        if (!isAuthenticated) return;
 
        if (quantity <= 0) {
            removeFromCart(productId, cartItemId);
            return;
        }
 
        try {
            const itemToUpdate = cartItems.find(item => 
                cartItemId ? item.cart_item_id === cartItemId : item.id === productId
            );
            const idToUpdate = cartItemId || itemToUpdate?.cart_item_id || productId;
 
            // Optimistic update
            setCartItems(prev => prev.map(item => {
                if (cartItemId) {
                    return item.cart_item_id === cartItemId ? { ...item, quantity } : item;
                }
                return item.id === productId ? { ...item, quantity } : item;
            }));
 
            await cartApi.updateCartItem(Number(idToUpdate), quantity);
        } catch (error: any) {
            if (error?.message === 'Insufficient stock' || error?.message === 'Insufficient stock or product is out of stock') {
                toast.error("Max stock quantity reached");
            } else {
                toast.error(error?.message || "Failed to update quantity");
            }
            fetchCart(); // Revert
        }
    };

    const clearCartContext = async () => {
        if (!isAuthenticated) return;
        try {
            setCartItems([]);
            await cartApi.clearCart();
        } catch (error) {
            fetchCart();
        }
    };

    const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cartItems.reduce((acc, item) => acc + ((item.discount_price ? Number(item.discount_price) : item.price) * item.quantity), 0);
    
    const [discountAmount, setDiscountAmount] = useState(0);

    useEffect(() => {
        if (appliedCoupon && subtotal > 0) {
            if (subtotal >= (appliedCoupon.min_purchase || 0)) {
                if (appliedCoupon.discount_type === 'PERCENTAGE') {
                    setDiscountAmount((subtotal * appliedCoupon.discount_value) / 100);
                } else {
                    setDiscountAmount(appliedCoupon.discount_value);
                }
            } else {
                setDiscountAmount(0);
                // toast.error(`Min purchase for this coupon is ₹${appliedCoupon.min_purchase}`);
            }
        } else {
            setDiscountAmount(0);
        }
    }, [appliedCoupon, subtotal]);

    // Jewelry GST in India is typically 3%
    const gstRate = 3;
    const taxAmount = subtotal > 0 ? (subtotal * gstRate) / 100 : 0;
    const totalPrice = subtotal + taxAmount - discountAmount;

    const applyCoupon = (coupon: any) => {
        setAppliedCoupon(coupon);
    };

    const removeCoupon = () => {
        setAppliedCoupon(null);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart: clearCartContext,
            totalItems,
            totalPrice,
            discountAmount,
            appliedCoupon,
            applyCoupon,
            removeCoupon,
            isLoading,
            taxAmount,
            gstRate,
            subtotal
        }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
