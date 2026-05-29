"use client";

import React, { useState, useEffect } from "react";
import { ShoppingBag, Heart, Share2, Sparkles, AlertCircle } from "lucide-react";
import { Product, Variant } from "@/lib/mockData";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function FloatingPDPBar({ product }: { product: Product }) {
    const [isVisible, setIsVisible] = useState(true);
    const [isNearFooter, setIsNearFooter] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const scrolled = window.scrollY;
            const viewportHeight = window.innerHeight;
            const fullHeight = document.documentElement.scrollHeight;
            
            // If the user scrolls within 450px of the absolute bottom of the page (the footer height)
            if (fullHeight - (scrolled + viewportHeight) < 450) {
                setIsNearFooter(true);
            } else {
                setIsNearFooter(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        // Run once initially to set correct state
        handleScroll();

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const { addToCart, appliedCoupon } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
    const router = useRouter();

    const variants = typeof product.variants === 'string'
        ? JSON.parse(product.variants)
        : (product.variants || []);

    const [selectedSize, setSelectedSize] = useState<Variant | null>(
        variants && variants.length > 0 ? variants[0] : null
    );

    // Sync selected size with other components (e.g. PDPActions)
    useEffect(() => {
        const handleSizeChange = (e: Event) => {
            const customEvent = e as CustomEvent;
            const sizeId = customEvent.detail;
            const found = variants.find((v: Variant) => v.size_id === sizeId);
            if (found && found.size_id !== selectedSize?.size_id) {
                setSelectedSize(found);
            }
        };

        window.addEventListener("jashoda-size-change", handleSizeChange);
        return () => {
            window.removeEventListener("jashoda-size-change", handleSizeChange);
        };
    }, [variants, selectedSize]);

    const isInWishlistState = isInWishlist(product.id);

    // Calculate Prices
    const originalPrice = product.discount_price ? Number(product.discount_price) : Number(product.price);
    let finalPrice = originalPrice;
    let couponDiscount = 0;

    if (appliedCoupon && originalPrice >= (appliedCoupon.min_purchase || 0)) {
        if (appliedCoupon.discount_type === 'PERCENTAGE') {
            couponDiscount = (originalPrice * appliedCoupon.discount_value) / 100;
        } else {
            couponDiscount = appliedCoupon.discount_value;
        }
        finalPrice = originalPrice - couponDiscount;
    }

    const handleAddToCart = () => {
        if (variants && variants.length > 0 && !selectedSize) {
            toast.error('Please select a size');
            return;
        }
        addToCart(product, 1, selectedSize?.size_id, selectedSize?.size);
    };

    const handleBuyNow = () => {
        if (variants && variants.length > 0 && !selectedSize) {
            toast.error('Please select a size');
            return;
        }
        addToCart(product, 1, selectedSize?.size_id, selectedSize?.size);
        router.push('/cart');
    };

    const handleToggleWishlist = () => {
        if (isInWishlistState) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    const handleShare = async () => {
        const shareData = {
            title: product.name,
            text: `Check out this ${product.name} on Jashoda Jewels!`,
            url: typeof window !== 'undefined' ? window.location.href : '',
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(window.location.href);
                toast.success('Link copied to clipboard');
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    if (!isVisible) return null;

    const mainThumbnail = product.images?.[0] || product.image_url;
    const isOutOfStock = selectedSize 
        ? selectedSize.quantity <= 0 
        : (product.stock_quantity !== undefined && product.stock_quantity <= 0);

    const stockCount = selectedSize
        ? selectedSize.quantity
        : (product.stock_quantity ?? 0);

    return (
        <div className={cn(
            "fixed bottom-0 left-0 right-0 z-[100] transition-all duration-500 transform flex justify-center pointer-events-none select-none px-4 pb-4 md:pb-6",
            isNearFooter ? "translate-y-24 opacity-0" : "translate-y-0 opacity-100"
        )}>
            {/* Desktop Capsule / Mobile Bottom Drawer layout */}
            <div className="w-full max-w-5xl bg-white/95 backdrop-blur-xl border border-gray-200/60 shadow-[0_24px_50px_rgba(0,0,0,0.18)] rounded-2xl md:rounded-full p-3 md:py-3.5 md:px-7 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pointer-events-auto transition-all animate-in fade-in slide-in-from-bottom-8 duration-500">
                
                {/* Left Side: Product Image, Title, Price & Stock Info */}
                <div className="flex items-center gap-3 shrink-0">
                    <div className="w-11 h-11 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0 relative hidden sm:block">
                        <img 
                            src={api.getMediaUrl(mainThumbnail)} 
                            alt={product.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = '/luxury-product-thumb.png';
                            }}
                        />
                    </div>
                    
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs md:text-sm font-bold text-gray-900 truncate max-w-[180px] md:max-w-[240px] font-sans">
                            {product.name}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs md:text-sm font-black text-[#702540] font-sans">
                                ₹{finalPrice.toLocaleString()}
                            </span>
                            {product.discount_price && (
                                <span className="text-[10px] md:text-xs text-gray-400 line-through font-sans">
                                    ₹{Number(product.price).toLocaleString()}
                                </span>
                            )}
                            <span className="h-3 w-[1px] bg-gray-200" />
                            {isOutOfStock ? (
                                <span className="text-[9px] md:text-[10px] text-red-500 font-bold uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                                    <AlertCircle className="w-2.5 h-2.5" /> Out of Stock
                                </span>
                            ) : stockCount <= 3 ? (
                                <span className="text-[9px] md:text-[10px] text-orange-500 font-bold uppercase tracking-wider flex items-center gap-0.5 animate-pulse">
                                    <AlertCircle className="w-2.5 h-2.5" /> Only {stockCount} Left!
                                </span>
                            ) : (
                                <span className="text-[9px] md:text-[10px] text-green-600 font-bold uppercase tracking-wider flex items-center gap-0.5">
                                    <Sparkles className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" /> In Stock ({stockCount} available)
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Side: Size Selector, Actions (Add to Cart, Buy Now), Wishlist, Share */}
                <div className="flex items-center justify-between md:justify-end gap-3 flex-1 md:flex-initial">
                    
                    {/* Size Selector Dropdown (if variants present) */}
                    {variants && variants.length > 0 && (
                        <div className="relative flex items-center shrink-0">
                            <select
                                value={selectedSize?.size_id || ""}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    const found = variants.find((v: Variant) => v.size_id === Number(val));
                                    if (found) {
                                        setSelectedSize(found);
                                        window.dispatchEvent(new CustomEvent("jashoda-size-change", { detail: found.size_id }));
                                    }
                                }}
                                className="bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold py-2.5 pl-3 pr-8 rounded-xl cursor-pointer hover:border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#702540] uppercase tracking-wider"
                            >
                                {variants.map((v: Variant) => (
                                    <option key={v.size_id} value={v.size_id} disabled={v.quantity <= 0}>
                                        Size {v.size} {v.quantity <= 0 ? "(Out)" : ""}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 flex-1 md:flex-initial">
                        <button
                            onClick={handleAddToCart}
                            disabled={isOutOfStock}
                            className="flex-1 md:flex-initial px-4 md:px-5 py-2.5 rounded-xl border border-[#31111B] text-[#31111B] font-bold tracking-widest text-[10px] uppercase flex items-center justify-center gap-1.5 hover:bg-[#31111B]/5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                            Add to Bag
                        </button>
                        
                        <button
                            onClick={handleBuyNow}
                            disabled={isOutOfStock}
                            className="flex-1 md:flex-initial px-4 md:px-5 py-2.5 rounded-xl bg-[#31111B] text-[#D4AF37] font-bold tracking-widest text-[10px] uppercase hover:bg-[#4a1825] transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                            Buy Now
                        </button>
                    </div>

                    {/* Divider on desktop */}
                    <span className="hidden sm:block h-6 w-[1px] bg-gray-200 shrink-0 mx-1" />

                    {/* Wishlist & Share Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            onClick={handleToggleWishlist}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                                isInWishlistState 
                                    ? "bg-rose-50 border-rose-200 text-rose-500" 
                                    : "bg-gray-50 border-gray-100 text-gray-500 hover:text-[#31111B] hover:border-gray-200"
                            }`}
                            title={isInWishlistState ? "Remove from Wishlist" : "Add to Wishlist"}
                        >
                            <Heart className={`w-4 h-4 ${isInWishlistState ? "fill-current" : ""}`} />
                        </button>
                        
                        <button
                            onClick={handleShare}
                            className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-gray-500 hover:text-[#31111B] hover:border-gray-200 transition-all cursor-pointer flex items-center justify-center"
                            title="Share Product"
                        >
                            <Share2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
