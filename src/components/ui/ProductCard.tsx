"use client";

import React from "react";
import Image from "next/image";
import { Heart, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";



import Link from "next/link";
import { Star } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { Product as MockProduct } from "@/lib/mockData";
import { toast } from "react-hot-toast";

interface ProductCardProps {
    product: MockProduct & { image?: string | any, image_url?: string };
    variant?: 'light' | 'dark';
}

export default function ProductCard({ product, variant = 'light' }: ProductCardProps) {
    const isDark = variant === 'dark';
    const { addToCart } = useCart();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
    const isInWishlistState = isInWishlist(product.id);

    const [currentImgIndex, setCurrentImgIndex] = React.useState(0);

    // Extract valid images into an array for the slider
    const validImages: string[] = [];
    
    let mainImg = '';
    if (typeof product.image === 'string' && product.image !== '/images/placeholder.jpg') {
        mainImg = product.image;
    } else if (product.image && typeof product.image === 'object' && product.image.url) {
        mainImg = product.image.url;
    } else if (product.image_url) {
        mainImg = product.image_url;
    }

    if (mainImg) validImages.push(mainImg);

    if (product.images && Array.isArray(product.images)) {
        product.images.forEach((img: any) => {
            const url = typeof img === 'string' ? img : img?.url;
            if (url && url !== '/images/placeholder.jpg' && !validImages.includes(url)) {
                validImages.push(url);
            }
        });
    }

    if (validImages.length === 0) {
        validImages.push('/diamond-pendant.png'); // safe fallback
    }

    // Auto-slide effect
    React.useEffect(() => {
        let interval: NodeJS.Timeout;
        if (validImages.length > 1) {
            interval = setInterval(() => {
                setCurrentImgIndex((prev) => (prev + 1) % validImages.length);
            }, 2500); // Crossfade image every 2.5 seconds
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [validImages.length]);

    // Safely parse prices to numbers for calculations
    const displayPrice = product.discount_price
        ? Number(product.discount_price)
        : Number(product.price);

    const originalPriceNum = product.discount_price
        ? Number(product.price)
        : null;

    // Calculate discount percentage
    const discountPercentage = originalPriceNum && displayPrice
        ? Math.round(((originalPriceNum - displayPrice) / originalPriceNum) * 100)
        : 0;

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
    };

    const handleToggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (isInWishlistState) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.01 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`group relative w-full h-full flex flex-col flex-shrink-0 rounded-2xl overflow-hidden transition-all duration-500 border ${
                isDark 
                    ? 'bg-[#151515] border-white/5 hover:border-[#C5A059]/20 shadow-lg hover:shadow-[0_20px_40px_rgba(197,160,89,0.06)]' 
                    : 'bg-white border-gray-100 hover:border-[#C5A059]/30 shadow-md hover:shadow-[0_20px_40px_rgba(197,160,89,0.12)] p-1 pb-4'
            }`}
        >
            {/* Badge Overlay */}
            {product.badge && (
                <div className={`absolute top-4 left-4 z-20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md rounded ${product.badge === 'Best Seller' ? 'bg-gradient-to-r from-yellow-400 to-[#C5A059]' : 'bg-gradient-to-r from-rose-400 to-rose-600'
                    }`}>
                    {product.badge}
                </div>
            )}

            {/* Low Stock Badge */}
            {product.stock_quantity !== undefined && product.stock_quantity > 0 && product.stock_quantity <= 5 && (
                <div className={`absolute top-4 ${product.badge ? 'left-[100px]' : 'left-4'} z-20 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[#31111B] bg-white/90 backdrop-blur-sm border border-[#C5A059]/20 shadow-sm rounded-full flex items-center gap-1.5 animate-pulse`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    Only {product.stock_quantity} Left
                </div>
            )}

            {/* Wishlist Button */}
            <button
                onClick={handleToggleWishlist}
                className={`absolute top-4 right-4 z-20 p-2 rounded-full transition-all transform hover:scale-110 ${isInWishlistState
                    ? 'bg-[#31111B] text-[#C5A059] shadow-md'
                    : isDark ? 'bg-black/40 backdrop-blur-md text-white hover:bg-black/60 hover:text-[#C5A059]' : 'bg-white/80 backdrop-blur-md text-[#31111B] hover:bg-white hover:shadow-md'
                    }`}
            >
                <Heart className={`w-5 h-5 ${isInWishlistState ? 'fill-[#C5A059]' : ''}`} />
            </button>

            {/* Image Container with Slider Effect */}
            <Link href={`/shop/${product.id}`} className={`block relative aspect-[3/4] w-full overflow-hidden ${isDark ? 'bg-[#09090B] rounded-t-xl' : 'bg-[#F9F9F9] rounded-xl'}`}>
                {validImages.map((imgUrl, idx) => (
                    <Image
                        key={`${imgUrl}-${idx}`}
                        src={imgUrl}
                        alt={`${product.name} - ${idx + 1}`}
                        fill
                        className={`object-cover transition-all duration-1000 ease-in-out group-hover:scale-105 ${
                            idx === currentImgIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                        unoptimized={imgUrl.startsWith('http')}
                    />
                ))}

                {/* Slider Indicators */}
                {validImages.length > 1 && (
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-20">
                        {validImages.map((_, idx) => (
                            <div 
                                key={idx} 
                                className={`h-1.5 rounded-full transition-all duration-500 shadow-sm ${idx === currentImgIndex ? 'w-4 bg-[#C5A059] opacity-100' : 'w-1.5 bg-gray-300 opacity-60'}`} 
                            />
                        ))}
                    </div>
                )}

                {/* Semi-Circle Quick Add Button */}
                <button
                    onClick={handleAddToCart}
                    className={`absolute bottom-0 left-1/2 -translate-x-1/2 z-30 w-20 h-10 rounded-t-full flex items-center justify-center pt-2.5 transition-all duration-300 ease-out shadow-sm hover:shadow-md cursor-pointer bg-white/90 backdrop-blur-md border border-gray-200/80 hover:border-[#C5A059]/50 text-[#31111B] hover:text-[#C5A059] hover:bg-white opacity-100 translate-y-0 sm:opacity-0 sm:translate-y-4 group-hover:opacity-100 group-hover:translate-y-0`}
                    title="Add to Cart"
                >
                    <ShoppingBag className="w-4.5 h-4.5" />
                </button>
            </Link>

            {/* Product Details */}
            <div className="pt-4 text-left px-3 pb-3 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-1">
                    <Link href={`/shop/${product.id}`} className="block w-full">
                        <h3 className={`text-xs sm:text-sm md:text-base font-sans leading-tight transition-colors line-clamp-2 pr-2 min-h-[2.5em] ${isDark ? 'text-white/90 hover:text-white font-medium' : 'text-[#404040] hover:text-[#31111B] font-medium'}`}>{product.name}</h3>
                    </Link>
                </div>

                {/* Rating */}
                <div className="mt-auto">
                    {product.rating && (
                        <div className="flex items-center gap-1 mb-1.5">
                            <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        size={10}
                                        fill={i < Math.floor(product.rating || 0) ? "#C5A059" : "none"}
                                        className={i < Math.floor(product.rating || 0) ? "text-[#C5A059]" : "text-gray-300"}
                                        style={{ stroke: i < Math.floor(product.rating || 0) ? '#C5A059' : undefined }}
                                    />
                                ))}
                            </div>
                            <span className="text-[10px] text-gray-400 ml-1">({product.rating})</span>
                        </div>
                    )}

                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mt-2">
                        <p className={`font-bold font-serif text-sm sm:text-base md:text-lg whitespace-nowrap ${isDark ? 'text-[#C5A059]' : 'text-[#31111B]'}`}>₹ {displayPrice.toLocaleString()}</p>
                        {originalPriceNum && discountPercentage > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <p className="text-[10px] sm:text-xs text-gray-400 line-through whitespace-nowrap">₹ {originalPriceNum.toLocaleString()}</p>
                                <span className="text-[9px] sm:text-[10px] font-bold text-green-600 px-1 py-0.5 bg-green-50 rounded whitespace-nowrap">
                                    {discountPercentage}% OFF
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
