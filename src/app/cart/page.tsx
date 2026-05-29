"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApplyOfferModal } from "@/components/offers/ApplyOfferModal";
import { Ticket, X } from "lucide-react";

export default function CartPage() {
    const {
        cartItems,
        updateQuantity,
        removeFromCart,
        totalPrice,
        totalItems,
        appliedCoupon,
        removeCoupon,
        discountAmount,
        taxAmount,
        subtotal
    } = useCart();
    const { isAuthenticated, isLoading, promptLogin } = useAuth();
    const router = useRouter();

    const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);

    const finalTotal = totalPrice; // CartContext's totalPrice is now subtotal - discount + tax

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/');
            setTimeout(() => {
                promptLogin();
            }, 500);
        }
    }, [isAuthenticated, isLoading, router, promptLogin]);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (!isAuthenticated) {
        return null;
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 bg-white relative z-10">
                <div className="w-24 h-24 bg-[#FAFAFA] rounded-full flex items-center justify-center mb-8 shadow-inner border border-[#31111B]/5">
                    <ShoppingBag className="w-10 h-10 text-[#C5A059]" strokeWidth={1} />
                </div>
                <h1 className="text-4xl font-serif text-[#31111B] mb-4 tracking-wide">Your Bag is Empty</h1>
                <p className="text-gray-500 mb-10 text-center max-w-md font-light leading-relaxed">
                    Discover our masterful creations and find the perfect piece to elevate your collection.
                </p>
                <Link href="/shop">
                    <Button className="bg-[#31111B] text-[#D4AF37] px-10 py-6 rounded-full hover:bg-[#4a1825] transition-colors uppercase tracking-widest text-xs font-bold shadow-lg shadow-[#31111B]/20">
                        Explore Collection
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-12 pb-24 px-4 md:px-8 bg-white relative z-10">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-end justify-between mb-12 border-b border-[#31111B]/10 pb-6">
                    <h1 className="text-4xl md:text-5xl font-sans font-extrabold text-[#31111B] tracking-tight">Shopping Cart</h1>
                    <span className="text-[#804c00] font-bold tracking-widest uppercase text-xs bg-[#C5A059]/10 px-4 py-2 rounded-full border border-[#C5A059]/20">
                        {totalItems} {totalItems === 1 ? 'Piece' : 'Pieces'}
                    </span>
                </div>

                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Cart Items List */}
                    <div className="flex-1 space-y-0">
                        {cartItems.map((item) => (
                            <div key={item.cart_item_id || `${item.id}-${item.selected_size}`} className="py-6 border-b border-[#31111B]/10 flex flex-col sm:flex-row gap-6 items-start group">
                                {/* Image */}
                                <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 bg-[#FAFAFA] rounded-2xl overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                                    <Image
                                        src={item.images?.[0] || item.image_url || "/diamond-pendant.png"}
                                        alt={item.name}
                                        fill
                                        className="object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-out"
                                        unoptimized={!!(item.images?.[0] || item.image_url)?.startsWith('http')}
                                    />
                                </div>

                                {/* Details */}
                                <div className="flex-1 w-full h-full flex flex-col justify-between py-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="text-[9px] font-bold tracking-[0.2em] text-[#C5A059] uppercase mb-1.5 block">{item.category || "Jewelry"}</span>
                                            <h3 className="text-xl sm:text-2xl font-serif text-[#31111B] mb-1.5">{item.name}</h3>
                                            <p className="text-xs text-gray-500 font-light">
                                                {item.metalType || "Pure Silver"}
                                                {(item.selected_size || item.size) && ` • Size: ${item.selected_size || item.size}`}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id, item.cart_item_id)}
                                            className="text-gray-300 hover:text-[#31111B] transition-colors p-2 rounded-full hover:bg-gray-50 group/trash"
                                        >
                                            <Trash2 className="w-5 h-5 transition-transform group-hover/trash:scale-110" strokeWidth={1.5} />
                                        </button>
                                    </div>

                                    <div className="flex justify-between items-end mt-auto pt-3">
                                        {/* Quantity Control */}
                                        <div className="flex items-center border border-[#31111B]/20 rounded-full h-9 w-28 bg-white">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1, item.cart_item_id)}
                                                className="w-9 h-full flex items-center justify-center text-[#31111B] hover:bg-[#31111B]/5 rounded-l-full transition-colors"
                                            >
                                                <Minus className="w-3 h-3" strokeWidth={2} />
                                            </button>
                                            <span className="flex-1 text-center text-xs font-medium text-[#31111B]">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1, item.cart_item_id)}
                                                className="w-9 h-full flex items-center justify-center text-[#31111B] hover:bg-[#31111B]/5 rounded-r-full transition-colors"
                                            >
                                                <Plus className="w-3 h-3" strokeWidth={2} />
                                            </button>
                                        </div>

                                        {/* Price */}
                                        <div className="text-right">
                                            <div className="flex flex-col items-end gap-0.5">
                                                <p className="text-xl sm:text-2xl font-serif text-[#31111B]">₹{((item.discount_price ? Number(item.discount_price) : item.price) * item.quantity).toLocaleString()}</p>
                                                {item.discount_price && Number(item.discount_price) < item.price && (
                                                    <p className="text-xs text-[#C5A059] line-through decoration-[#C5A059]/50">₹{(item.price * item.quantity).toLocaleString()}</p>
                                                )}
                                            </div>
                                            {item.quantity > 1 && (
                                                <p className="text-[10px] text-gray-400 font-light mt-1">₹{(item.discount_price ? Number(item.discount_price) : item.price).toLocaleString()} each</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="w-full lg:w-[360px] flex-shrink-0">
                        <div className="bg-[#FAFAFA] p-6 md:p-8 rounded-[24px] border border-[#31111B]/5 sticky top-32">
                            <h2 className="text-xl font-serif text-[#31111B] mb-6 pb-4 border-b border-[#31111B]/10">Order Summary</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-[#31111B]/70 font-light text-sm">
                                    <span>Subtotal</span>
                                    <span className="text-[#31111B] font-medium">₹{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-[#31111B]/70 font-light text-sm">
                                    <span>Shipping</span>
                                    <span className="text-[#C5A059] font-bold tracking-wide uppercase text-[9px] self-center">Complimentary</span>
                                </div>
                                <div className="flex justify-between text-[#31111B]/70 font-light text-sm">
                                    <span>Tax (GST 3%)</span>
                                    <span className="text-[#31111B] font-medium">₹{Math.round(taxAmount).toLocaleString()}</span>
                                </div>

                                {appliedCoupon ? (
                                    <div className="flex justify-between items-center bg-[#31111B]/5 p-3 rounded-xl border border-[#31111B]/10 mt-5">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-bold text-[#C5A059] uppercase tracking-widest mb-1">Offer Applied</span>
                                            <span className="text-sm font-bold text-[#31111B] tracking-wide">{appliedCoupon.code}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm font-bold text-[#31111B]">-₹{discountAmount.toLocaleString()}</span>
                                            <button
                                                onClick={() => removeCoupon()}
                                                className="p-1 hover:bg-[#31111B]/10 rounded-full text-[#31111B] transition-colors"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="pt-2 mt-3">
                                        <button
                                            onClick={() => setIsOfferModalOpen(true)}
                                            className="w-full flex items-center justify-between p-3.5 border border-dashed border-[#C5A059]/40 rounded-xl hover:border-[#C5A059] hover:bg-[#C5A059]/5 transition-all text-[#31111B]/60 group"
                                        >
                                            <div className="flex items-center gap-2.5">
                                                <Ticket className="w-3.5 h-3.5 text-[#C5A059] opacity-70 group-hover:opacity-100 transition-opacity" />
                                                <span className="text-xs font-light">Have a promo code?</span>
                                            </div>
                                            <span className="text-[9px] font-bold text-[#C5A059] uppercase tracking-wider">Apply</span>
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="border-t border-[#31111B]/10 pt-5 mb-6">
                                <div className="flex justify-between items-end">
                                    <span className="text-base font-medium text-[#31111B]">Total</span>
                                    <span className="text-2xl font-serif text-[#31111B]">₹{finalTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            <Link href="/checkout" className="block w-full">
                                <Button className="w-full h-12 bg-[#31111B] text-[#D4AF37] hover:bg-[#4a1825] text-[10px] uppercase tracking-[0.2em] font-bold rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-[#31111B]/10 transition-all duration-300">
                                    Proceed to Checkout <ArrowRight className="w-3.5 h-3.5" />
                                </Button>
                            </Link>

                            <div className="mt-5 flex flex-col gap-2 items-center justify-center">
                                <p className="text-[8px] uppercase tracking-[0.2em] text-center text-[#31111B]/40 font-bold">
                                    Secure Checkout • Free Returns • 100% Authentic
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ApplyOfferModal
                isOpen={isOfferModalOpen}
                onClose={() => setIsOfferModalOpen(false)}
                cartTotal={subtotal}
                onApply={(discount) => { }} // No longer needed as ApplyOfferModal will handle it
            />
        </div>
    );
}
