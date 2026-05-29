"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { Category } from "@/lib/mockData";
import Image from "next/image";
import { useNavigation } from "@/contexts/NavigationContext";

const PRICERANGES = [
    { label: "Under ₹10k", min: 0, max: 10000 },
    { label: "₹10k - ₹25k", min: 10000, max: 25000 },
    { label: "₹25k - ₹50k", min: 25000, max: 50000 },
    { label: "Above ₹50k", min: 50000, max: 1000000 },
];

export default function ShopHero() {
    const { genders, occasions, categories: allParentCategories } = useNavigation();
    const [activeTab, setActiveTab] = useState("Category");
    const [promos, setPromos] = useState<any[]>([]);
    const [currentPromoIndex, setCurrentPromoIndex] = useState(0);

    useEffect(() => {
        const fetchPromos = async () => {
            const res = await api.getPromos(true).catch(() => null);
            if (res?.data) setPromos(res.data);
        };
        fetchPromos();
    }, []);

    const currentPromo = promos.length > 0 ? promos[currentPromoIndex] : null;

    const getPromoVideoUrl = (url: string) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        const apiDomain = process.env.NEXT_PUBLIC_IMAGE_URL || 'http://localhost:3000';
        return `${apiDomain}${url.startsWith('/') ? '' : '/'}${url}`;
    };

    const tabs = ["Category", "Price", "Occasion", "Gender"];

    return (
        <section className="w-full bg-white overflow-hidden border-b border-gray-100">
            <div className="flex flex-col md:flex-row h-auto md:h-[480px]">
                {/* Left Sidebar */}
                <div className="w-full md:w-64 bg-[#FCFAF8] border-r border-gray-100 py-6 overflow-y-auto">
                    <div className="flex flex-row md:flex-col gap-1.5 px-3 overflow-x-auto md:overflow-x-visible no-scrollbar">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={cn(
                                    "whitespace-nowrap md:whitespace-normal text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider transition-all duration-300 rounded-xl flex items-center justify-between group min-w-fit md:min-w-0",
                                    activeTab === tab
                                        ? "text-[#31111B] bg-white shadow-md border-l-2 border-[#C5A059] font-bold"
                                        : "text-gray-500 hover:text-[#31111B] hover:bg-white/50"
                                )}
                            >
                                <span className="flex items-center gap-3">
                                    <div className={cn(
                                        "hidden md:block w-1.5 h-1.5 rounded-full transition-all duration-300",
                                        activeTab === tab ? "bg-[#C5A059] scale-125" : "bg-transparent group-hover:bg-[#C5A059]/40"
                                    )} />
                                    {tab}
                                </span>
                                <ChevronRight className={cn(
                                    "hidden md:block w-3.5 h-3.5 transition-transform duration-300 text-gray-400",
                                    activeTab === tab ? "opacity-100 transform translate-x-0 text-[#C5A059]" : "opacity-0 transform -translate-x-2"
                                )} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Center Content */}
                <div className="flex-1 p-6 md:p-10 bg-white overflow-y-auto custom-scrollbar">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                        >
                            {activeTab === "Category" && (
                                <div>
                                    <div className="flex items-center gap-2 mb-6">
                                        <Sparkles className="w-4 h-4 text-[#C5A059]" />
                                        <h3 className="text-[12px] font-sans tracking-[0.25em] uppercase font-bold text-[#C5A059]">Discover Collections</h3>
                                    </div>
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                                        {allParentCategories.map((cat) => (
                                            <Link
                                                key={cat.id}
                                                href={`/shop?category=${cat.slug}`}
                                                className="flex flex-col items-center gap-3 group text-center"
                                            >
                                                <div className="w-20 h-20 relative bg-white rounded-2xl p-2 border border-gray-100 shadow-[0_4px_12px_rgba(0,0,0,0.03)] group-hover:shadow-[0_12px_24px_rgba(197,160,89,0.12)] group-hover:border-[#C5A059]/40 transition-all duration-500 overflow-hidden transform group-hover:-translate-y-1">
                                                    {(cat.image_url || cat.image) ? (
                                                        <Image
                                                            src={(cat.image_url || cat.image) as string}
                                                            alt={cat.name}
                                                            fill
                                                            className="object-contain p-1.5 group-hover:scale-110 transition-transform duration-700"
                                                            unoptimized
                                                        />
                                                    ) : (
                                                        <Image src="/diamond-pendant.png" alt={cat.name} fill className="object-contain p-1.5" />
                                                    )}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-[#C5A059]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                                <span className="text-[10px] font-sans tracking-wide uppercase font-semibold text-[#31111B]/90 group-hover:text-[#C5A059] transition-colors">{cat.name}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === "Price" && (
                                <div className="flex flex-col gap-5 max-w-xl">
                                    <h3 className="text-[12px] font-sans tracking-[0.25em] uppercase font-bold text-[#C5A059] mb-6 text-center md:text-left">Shop by Price</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {PRICERANGES.map((range) => (
                                            <Link
                                                key={range.label}
                                                href={`/shop?min=${range.min}&max=${range.max}`}
                                                className="flex items-center justify-between p-4.5 rounded-2xl border border-gray-100 hover:border-[#C5A059]/30 hover:bg-[#FCFAF8] hover:shadow-lg hover:shadow-[#C5A059]/5 transition-all group"
                                            >
                                                <div className="flex flex-col">
                                                    <span className="text-[9px] text-gray-400 uppercase tracking-wider mb-0.5">Starting</span>
                                                    <span className="text-[#31111B] text-xs font-bold uppercase tracking-wide group-hover:text-[#C5A059]">{range.label}</span>
                                                </div>
                                                <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#C5A059] transition-colors">
                                                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-white" />
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Additional tabs like Occasion and Gender can be implemented similarly */}
                            {(activeTab === "Occasion" || activeTab === "Gender") && (
                                <div className="py-20 text-center text-gray-400">
                                    <p className="text-xs font-sans tracking-wider uppercase">Browse our curated collections for various {activeTab.toLowerCase()}s by clicking below.</p>
                                    <Link href="/shop" className="mt-4 inline-flex items-center gap-1.5 text-[#C5A059] font-bold hover:text-[#31111B] text-xs uppercase tracking-widest transition-colors">
                                        View All Collections <ChevronRight size={12} />
                                    </Link>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Right Promo (Reel) */}
                <div className="hidden lg:flex w-[300px] xl:w-[350px] h-full relative bg-[#0A0A0A] border-l border-gray-900 overflow-hidden flex-shrink-0">
                    {currentPromo ? (
                        <div className="w-full h-full relative">
                            <video
                                src={getPromoVideoUrl(currentPromo.video_url)}
                                className="w-full h-full object-cover"
                                autoPlay
                                muted
                                playsInline
                                loop
                                onError={(e) => {
                                    (e.target as HTMLVideoElement).parentElement!.style.background = "linear-gradient(45deg, #31111B, #702540)";
                                }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#11050A] via-transparent to-black/30" />
                            <div className="absolute bottom-8 left-8 text-white z-10">
                                <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-[8px] xl:text-[9px] font-bold uppercase tracking-[0.2em] mb-3 border border-white/10 items-center gap-2 flex w-fit">
                                    <div className="w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse" />
                                    Featured
                                </span>
                                <h4 className="text-xl font-serif italic mb-4 leading-tight text-white/95">{currentPromo.title || "Elite Collection"}</h4>
                                <Link href={currentPromo.link_url || "/shop"} className="group inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.2em] bg-white text-[#31111B] py-2 px-5 xl:py-2.5 xl:px-7 rounded-full hover:bg-[#C5A059] hover:text-white transition-all duration-300 shadow-lg active:scale-95">
                                    Explore <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-white/20 gap-4 bg-[#0A0A0A]">
                            <Sparkles size={40} className="animate-pulse" />
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em]">Signature Collections</span>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
