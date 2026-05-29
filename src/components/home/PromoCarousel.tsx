"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useLenis } from "lenis/react";

const staticPromotions = [
    {
        id: 1,
        title: "Timeless Heritage",
        description: "A masterful fusion of Rajputana soul and contemporary precision. Explore the signature diamond collection designed for the modern heirloom.",
        image_url: "/diamond-pendant.png",
        secondary_image_url: "/diamond-bangle.png",
        cta_text: "Discover Archival"
    },
    {
        id: 2,
        title: "The Golden Era",
        description: "An architectural manifesto in pure 24k gold. Hand-selected pieces that defined the essence of royal luxury.",
        image_url: "/gold-rings-banner.png",
        cta_text: "Explore Edition"
    }
];

export default function PromoCarousel() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(1);
    const [banners, setBanners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const lenis = useLenis();
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const router = useRouter();

    useEffect(() => {
        (async () => {
            try {
                const response = await api.getBanners(true, 'PROMO_CAROUSEL');
                setBanners(response.success && response.data.length > 0 ? response.data : staticPromotions);
            } catch {
                setBanners(staticPromotions);
            } finally {
                setLoading(false);
                setTimeout(() => lenis?.resize(), 100);
            }
        })();
    }, [lenis]);

    const resetTimer = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (banners.length <= 1) return;
        timerRef.current = setInterval(() => {
            setDirection(1);
            setCurrentIndex(prev => (prev + 1) % banners.length);
        }, 7000);
    };

    useEffect(() => {
        resetTimer();
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [currentIndex, banners.length]);

    const go = (dir: number, idx?: number) => {
        setDirection(dir);
        setCurrentIndex(idx !== undefined ? idx : prev =>
            dir > 0 ? (prev + 1) % banners.length : (prev - 1 + banners.length) % banners.length
        );
    };

    const handleBannerClick = (banner: any) => {
        if (banner.link_url) { router.push(banner.link_url); return; }
        const q = new URLSearchParams();
        if (banner.category_id) q.append("category", banner.category_id);
        if (banner.subcategory_id) q.append("subcategory", banner.subcategory_id);
        if (banner.gender_id) q.append("gender", banner.gender_id);
        if (banner.occasion_id) q.append("occasion", banner.occasion_id);
        router.push(`/shop${q.toString() ? `?${q.toString()}` : ""}`);
    };

    if (loading) return (
        <div className="w-full h-[80vh] bg-[#FAFAFA] flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-[#C5A059]/20 border-t-[#C5A059] rounded-full animate-spin" />
        </div>
    );
    if (!banners.length) return null;

    return (
        <section className="w-full bg-[#FAFAFA] py-6 px-4 md:px-8">
            <div className="max-w-[1600px] mx-auto">
                
                {/* ── Bento Grid Layout ── */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-4 h-auto md:h-[75vh]"
                    >
                        {/* ── Cell 1: Hero Image (large) ── */}
                        <div className="md:col-span-7 relative rounded-[28px] overflow-hidden bg-[#E8E0D5] group min-h-[350px]">
                            <motion.img
                                key={`img-${currentIndex}`}
                                initial={{ scale: 1.08 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 8, ease: "easeOut" }}
                                src={api.getMediaUrl(banners[currentIndex].image_url)}
                                alt={banners[currentIndex].title}
                                className="absolute inset-0 w-full h-full object-cover object-center"
                            />
                            {/* Subtle dark bottom fade */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#31111B]/60 via-transparent to-transparent" />

                            {/* Bottom-left label */}
                            <div className="absolute bottom-6 left-6 z-10">
                                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] tracking-[0.25em] uppercase font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />
                                    New Season
                                </span>
                            </div>
                        </div>

                        {/* ── Right Column ── */}
                        <div className="md:col-span-5 flex flex-col gap-4 h-full">

                            {/* ── Cell 2: Editorial Text Card ── */}
                            <div className="flex-[1.4] rounded-[28px] bg-[#31111B] p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
                                {/* Decorative gold accent blob */}
                                <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#C5A059]/10 blur-3xl" />
                                <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-[#C5A059]/5 blur-2xl" />

                                <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="h-[1px] w-6 bg-[#C5A059]" />
                                        <span className="text-[9px] tracking-[0.4em] text-[#C5A059]/80 font-bold uppercase">Jashoda Originals</span>
                                    </div>
                                    <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-white leading-[1.1] tracking-tight mb-4 italic">
                                        {banners[currentIndex].title || 'Exquisite Collection'}
                                    </h2>
                                    <p className="text-white/50 text-xs md:text-sm font-light leading-relaxed">
                                        {banners[currentIndex].description}
                                    </p>
                                </div>

                                <div className="relative z-10 mt-6">
                                    <button
                                        onClick={() => handleBannerClick(banners[currentIndex])}
                                        className="group flex items-center gap-3 text-[#C5A059] text-[11px] uppercase tracking-[0.3em] font-bold hover:gap-5 transition-all duration-500"
                                    >
                                        {banners[currentIndex].cta_text || 'Discover Archive'}
                                        <span className="w-8 h-8 rounded-full border border-[#C5A059]/30 flex items-center justify-center group-hover:bg-[#C5A059] group-hover:border-[#C5A059] transition-all duration-500">
                                            <ArrowRight className="w-4 h-4 group-hover:text-white transition-colors duration-300" />
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* ── Cell 3: Secondary Product Image ── */}
                            <div className="flex-1 rounded-[28px] bg-[#F0E8DC] relative overflow-hidden group min-h-[160px]">
                                {banners[currentIndex].secondary_image_url || banners[currentIndex].image_url ? (
                                    <motion.img
                                        key={`img2-${currentIndex}`}
                                        initial={{ scale: 1.08 }}
                                        animate={{ scale: 1 }}
                                        transition={{ duration: 8, ease: "easeOut" }}
                                        src={api.getMediaUrl(banners[currentIndex].secondary_image_url || banners[currentIndex].image_url)}
                                        alt=""
                                        className="absolute inset-0 w-full h-full object-cover object-center"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <span className="text-[#31111B]/20 text-xs tracking-widest uppercase">Jashoda Jewels</span>
                                    </div>
                                )}

                                {/* Bottom pill navigation */}
                                <div className="absolute bottom-4 inset-x-0 flex justify-center gap-2 z-10">
                                    {banners.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => go(idx > currentIndex ? 1 : -1, idx)}
                                            className={`rounded-full transition-all duration-500 shadow-sm ${idx === currentIndex
                                                ? 'w-8 h-2 bg-[#31111B]'
                                                : 'w-2 h-2 bg-[#31111B]/30 hover:bg-[#31111B]/60'
                                            }`}
                                            aria-label={`Go to slide ${idx + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                    </motion.div>
                </AnimatePresence>

                {/* ── Footer Row: Index + Prev/Next ── */}
                <div className="flex items-center justify-between mt-4 px-1">
                    <span className="text-[10px] tracking-[0.3em] text-[#31111B]/40 uppercase font-bold">
                        {String(currentIndex + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => go(-1)}
                            className="p-3 rounded-full border border-[#31111B]/10 bg-white hover:bg-[#31111B] hover:text-white hover:border-[#31111B] text-[#31111B] transition-all duration-300 shadow-sm"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5M5 12L12 19M5 12L12 5" /></svg>
                        </button>
                        <button
                            onClick={() => go(1)}
                            className="p-3 rounded-full border border-[#31111B]/10 bg-white hover:bg-[#31111B] hover:text-white hover:border-[#31111B] text-[#31111B] transition-all duration-300 shadow-sm"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12H19M19 12L12 5M19 12L12 19" /></svg>
                        </button>
                    </div>
                </div>

            </div>
        </section>
    );
}
