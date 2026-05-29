"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import { useLenis } from "lenis/react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Award, Truck } from "lucide-react";

export default function HomeVideo() {
  const [videoData, setVideoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);
  const lenis = useLenis();

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeatureIndex((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const response = await api.getHomeVideo();
        if (response.success && response.data) {
          setVideoData(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch home video", error);
      } finally {
        setLoading(false);
        setTimeout(() => lenis?.resize(), 100);
      }
    };
    fetchVideo();
  }, [lenis]);


  const handleScrollDown = () => {
    const offset = window.innerWidth < 768 ? 44 : 80;
    window.scrollTo({
      top: window.innerHeight - offset,
      behavior: "smooth"
    });
  };

  const displayData = videoData || {
    top_text: "A Legacy of Craftsmanship",
    title: "Welcome to",
    subtitle: "Jashoda Jewels",
    bottom_text: "Discover timeless elegance and uncompromised quality in every masterpiece we curate for you.",
    video_url: "/video/jashoda_video.mp4"
  };

  const videoUrl = displayData.video_url.startsWith('http')
    ? displayData.video_url
    : (displayData.video_url.startsWith('/video') ? displayData.video_url : api.getMediaUrl(displayData.video_url));

  return (
    <section 
      className="relative w-full h-[95vh] md:h-screen bg-black overflow-hidden select-none -mt-[44px] md:-mt-[80px] pt-[44px] md:pt-[80px]"
      aria-label="Welcome Video"
    >
      {/* ── Background Video (Full Bleed) ── */}
      <video
        className="absolute inset-0 w-full h-full object-cover z-0 filter brightness-[0.7] contrast-[1.02]"
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
      />

      {/* ── Cinematic Shadow Overlays ── */}
      {/* Dark vignette frame */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/60 via-transparent to-black/90 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-0 z-10 bg-black/15 pointer-events-none" />

      {/* ── Editorial Centered Content ── */}
      <div className="relative z-20 flex flex-col items-center justify-center h-full px-6 text-center max-w-5xl mx-auto pb-24 md:pb-28">
        
        {/* Subtle Luxury Star Decor & Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="flex flex-col items-center mb-6"
        >
          {/* Elegant gold geometric accent */}
          <div className="w-[1px] h-8 bg-gradient-to-b from-transparent to-[#C5A059] mb-3" />
          <span className="text-[#C5A059] font-sans uppercase tracking-[0.35em] text-[10px] md:text-xs font-bold">
            {displayData.top_text}
          </span>
        </motion.div>

        {/* Breathtaking Centered Title */}
        <motion.h1
          initial={{ opacity: 0, y: 25, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif leading-none tracking-tight mb-6"
        >
          <span className="block text-4xl md:text-6xl lg:text-7xl text-white/95 font-light tracking-wide mb-1">
            {displayData.title}
          </span>
          <span
            style={{ fontFamily: "'Montserrat', sans-serif" }}
            className="block text-3xl md:text-5xl lg:text-6xl pb-4 font-light uppercase tracking-[0.2em] bg-gradient-to-b from-[#FFFFFF] via-[#F2D7A1] to-[#C8A165] bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] mt-2"
          >
            {displayData.subtitle}
          </span>
        </motion.h1>

        {/* Elegant Description Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7 }}
          className="text-white/60 text-sm md:text-base lg:text-lg font-light tracking-[0.12em] max-w-xl mx-auto leading-relaxed mb-8"
        >
          {displayData.bottom_text}
        </motion.p>



      </div>

      {/* ── Luxury Bottom Value-Proposition Bar (Gives complete, robust product layout) ── */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, delay: 1 }}
        className="absolute bottom-6 inset-x-4 md:inset-x-8 z-20 flex justify-center pointer-events-auto"
      >
        <div className="max-w-6xl w-full hidden md:grid grid-cols-3 divide-x divide-white/10 rounded-2xl bg-black/45 backdrop-blur-md border border-white/5 shadow-[0_16px_48px_rgba(0,0,0,0.5)] p-6">
          <div className="flex items-start gap-4 px-4">
            <Award className="w-6 h-6 text-[#C5A059] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Heritage Craftsmanship</h4>
              <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-relaxed">Artisanal masterpieces shaped by century-old royal Rajputana goldsmith techniques.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-4">
            <ShieldCheck className="w-6 h-6 text-[#C5A059] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Certified Authenticity</h4>
              <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-relaxed">Every purchase is accompanied by government-hallmarked gold and certified diamond assurance.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 px-4">
            <Truck className="w-6 h-6 text-[#C5A059] shrink-0 mt-0.5" strokeWidth={1.5} />
            <div>
              <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Insured Secured Shipping</h4>
              <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-relaxed">Fully-insured global shipping in tamper-proof custom luxury packaging.</p>
            </div>
          </div>
        </div>

        <div className="w-full md:hidden rounded-xl bg-black/55 backdrop-blur-md border border-white/10 shadow-lg p-4 relative h-[100px] overflow-hidden flex items-center">
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-black/80 via-transparent to-black/80 pointer-events-none" />
          <AnimatePresence mode="wait">
            {activeFeatureIndex === 0 && (
              <motion.div key="feat-1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} className="flex items-center gap-4 px-2 w-full absolute">
                <Award className="w-8 h-8 text-[#C5A059] shrink-0" strokeWidth={1.5} />
                <div>
                  <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Heritage Craftsmanship</h4>
                  <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-snug">Artisanal masterpieces shaped by century-old royal Rajputana goldsmith techniques.</p>
                </div>
              </motion.div>
            )}
            {activeFeatureIndex === 1 && (
              <motion.div key="feat-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} className="flex items-center gap-4 px-2 w-full absolute">
                <ShieldCheck className="w-8 h-8 text-[#C5A059] shrink-0" strokeWidth={1.5} />
                <div>
                  <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Certified Authenticity</h4>
                  <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-snug">Every purchase is accompanied by government-hallmarked gold & certified diamond assurance.</p>
                </div>
              </motion.div>
            )}
            {activeFeatureIndex === 2 && (
              <motion.div key="feat-3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.5 }} className="flex items-center gap-4 px-2 w-full absolute">
                <Truck className="w-8 h-8 text-[#C5A059] shrink-0" strokeWidth={1.5} />
                <div>
                  <h4 className="text-[11px] font-bold tracking-[0.2em] text-[#EBE7E0] uppercase mb-0.5">Insured Secured Shipping</h4>
                  <p className="text-[9px] text-[#EBE7E0]/50 tracking-wider leading-snug">Fully-insured global shipping in tamper-proof custom luxury packaging.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            <div className={`h-1 rounded-full transition-all duration-500 ${activeFeatureIndex === 0 ? 'w-4 bg-[#C5A059]' : 'w-1.5 bg-white/20'}`} />
            <div className={`h-1 rounded-full transition-all duration-500 ${activeFeatureIndex === 1 ? 'w-4 bg-[#C5A059]' : 'w-1.5 bg-white/20'}`} />
            <div className={`h-1 rounded-full transition-all duration-500 ${activeFeatureIndex === 2 ? 'w-4 bg-[#C5A059]' : 'w-1.5 bg-white/20'}`} />
          </div>
        </div>
      </motion.div>

      {/* ── Luxury Scroll Down Indicator (Left Edge) ── */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6, duration: 1.2, ease: "easeOut" }}
        onClick={handleScrollDown}
        className="absolute bottom-32 left-10 z-30 flex flex-col items-center group cursor-pointer hidden md:flex"
      >
        {/* Luxury Gold Mouse Outline */}
        <div className="w-6 h-10 border border-[#C5A059]/40 rounded-full flex justify-center items-start pt-2 relative group-hover:border-[#C5A059] transition-colors duration-500 shadow-[0_4px_12px_rgba(0,0,0,0.15)] bg-black/10 backdrop-blur-xs">
          {/* Animated Gold Scroll Wheel Dot */}
          <motion.div 
            animate={{ 
              y: [0, 10, 0],
              opacity: [1, 0.3, 1]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 2.2, 
              ease: "easeInOut" 
            }}
            className="w-1 h-2 rounded-full bg-[#C5A059]"
          />
        </div>

        {/* Dynamic Dripping Gold Pointer Line */}
        <div className="w-[1px] h-12 bg-gradient-to-b from-[#C5A059]/40 via-[#C5A059]/10 to-transparent mt-2.5 relative overflow-hidden group-hover:h-16 transition-all duration-700">
          <motion.div 
            animate={{ y: ["-100%", "250%"] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-[#C5A059] to-transparent"
          />
        </div>

        {/* Minimalist Spaced Label */}
        <span className="text-[8px] uppercase tracking-[0.45em] text-[#C5A059]/60 font-bold mt-2 select-none group-hover:text-[#C5A059] transition-colors duration-500">
          Scroll
        </span>
      </motion.button>



    </section>
  );
}
