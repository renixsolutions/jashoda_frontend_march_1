"use client";

import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, Tag } from 'lucide-react';
import Image from 'next/image';
import { offersApi } from '@/lib/api';
import { useCart } from '@/contexts/CartContext';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export const PDPOffers: React.FC = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { appliedCoupon, applyCoupon, removeCoupon } = useCart();
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await offersApi.getAvailableOffers();
        if (res.success) {
          setOffers(res.data?.slice(0, 4) || []);
        }
      } catch (err) {
        console.error('Failed to fetch PDP offers:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOffers();
  }, []);

  const copyCode = (offer: any) => {
    if (appliedCoupon?.code === offer.code) {
      removeCoupon();
      toast.success(`Coupon ${offer.code} removed.`, {
        style: {
          background: '#31111B', color: '#EBE7E0', fontSize: '11px',
          fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em',
          border: '1px solid rgba(197, 160, 89, 0.3)'
        },
        iconTheme: { primary: '#C5A059', secondary: '#31111B' }
      });
      return;
    }

    navigator.clipboard.writeText(offer.code);
    applyCoupon(offer);
    setCopiedId(offer.id);
    setTimeout(() => setCopiedId(null), 2500);
    toast.success(`✓ ${offer.code} applied & copied!`, {
      style: {
        background: '#31111B', color: '#C5A059', fontSize: '11px',
        fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em',
        border: '1px solid rgba(197, 160, 89, 0.3)'
      },
      iconTheme: { primary: '#C5A059', secondary: '#31111B' }
    });
  };

  if (isLoading || offers.length === 0) return null;

  return (
    <div className="pb-6 mb-2 border-b border-[#31111B]/8 select-none w-full">
      {/* Section Header */}
      <div className="flex justify-between items-center mb-5 px-1">
        <h3 className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#31111B] flex items-center gap-2">
          <Tag className="w-3.5 h-3.5 text-[#C5A059]" strokeWidth={1.5} />
          Available Offers
        </h3>
        <a href="/offers" className="text-[9px] font-bold uppercase tracking-widest text-[#31111B]/30 hover:text-[#C5A059] flex items-center gap-0.5 transition-colors duration-300">
          View All <ChevronRight className="w-3 h-3" />
        </a>
      </div>

      {/* Offers List */}
      <div className="flex flex-col gap-3 w-full">
        {offers.map((offer, index) => {
          const isApplied = appliedCoupon?.code === offer.code;
          const isCopied = copiedId === offer.id;
          const isHovered = hoveredId === offer.id;
          const cleanDiscountVal = parseFloat(offer.discount_value || 0);

          return (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -3 }}
              onClick={() => copyCode(offer)}
              onHoverStart={() => setHoveredId(offer.id)}
              onHoverEnd={() => setHoveredId(null)}
              style={{
                background: isApplied
                  ? 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)'
                  : 'linear-gradient(150deg, #ffffff 0%, #f0f0f6 15%, #dcdce8 30%, #c8c8d8 48%, #dadadf 60%, #f0f0f6 72%, #e4e4ec 84%, #c4c4d4 100%)',
                boxShadow: isApplied
                  ? '0 4px 20px rgba(34,197,94,0.15), inset 0 1px 0 rgba(255,255,255,0.9)'
                  : isHovered
                  ? '0 20px 60px rgba(0,0,0,0.18), 0 6px 16px rgba(0,0,0,0.1), inset 0 2px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(120,120,150,0.2)'
                  : '0 8px 28px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06), inset 0 1.5px 0 rgba(255,255,255,1), inset 0 -1px 0 rgba(130,130,160,0.15)',
              }}
              className={cn(
                "w-full rounded-2xl relative overflow-hidden cursor-pointer border transition-all duration-400",
                isApplied
                  ? "border-green-300/70 ring-2 ring-green-200/50"
                  : "border-white/70 hover:border-white/90"
              )}
            >
              {/* Shimmer sweep on hover */}
              <AnimatePresence>
                {isHovered && !isApplied && (
                  <motion.div
                    initial={{ x: '-100%', opacity: 0 }}
                    animate={{ x: '200%', opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8, ease: 'easeInOut' }}
                    className="absolute inset-0 pointer-events-none z-20"
                    style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.45) 50%, transparent 100%)', width: '60%' }}
                  />
                )}
              </AnimatePresence>

              {/* Top highlight line */}
              <div className="absolute top-0 left-6 right-6 h-[1px] bg-white/95 pointer-events-none z-10" />

              {/* Center Logo Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                <Image
                  src="/logo.png"
                  alt=""
                  width={170}
                  height={170}
                  className="object-contain"
                  style={{ opacity: 0.2, filter: 'grayscale(100%) contrast(0.55)', transition: 'opacity 0.5s ease' }}
                />
              </div>

              {/* Left Punchout */}
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#F5F5F5] rounded-r-full z-10 border-r border-y border-gray-200/80"
                style={{ boxShadow: 'inset -3px 0 6px rgba(0,0,0,0.07)' }} />
              {/* Right Punchout */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#F5F5F5] rounded-l-full z-10 border-l border-y border-gray-200/80"
                style={{ boxShadow: 'inset 3px 0 6px rgba(0,0,0,0.07)' }} />

              <AnimatePresence mode="wait">
                {isApplied ? (
                  /* ── Applied State ── */
                  <motion.div
                    key="applied"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex items-center justify-between gap-4 px-6 py-4"
                  >
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold tracking-[0.3em] text-green-600 uppercase mb-0.5">Applied</span>
                      <span className="text-lg font-mono font-extrabold tracking-widest text-[#31111B]">{offer.code}</span>
                      <span className="text-[10px] font-serif text-[#31111B]/60 mt-0.5">
                        {offer.discount_type === 'PERCENTAGE' ? `${cleanDiscountVal}% OFF` : `₹${cleanDiscountVal} OFF`}
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-green-500" strokeWidth={1.5} />
                      <button className="text-[8px] font-bold uppercase tracking-wider text-red-400 hover:text-red-500 border border-red-200 bg-red-50 rounded-full px-3 py-1 transition-all">
                        Remove
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* ── Default Card State ── */
                  <motion.div
                    key="default"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="relative z-10"
                  >
                    {/* Top Section */}
                    <div className="px-5 pt-4 pb-3">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold tracking-[0.2em] text-[#1a1a2e] uppercase leading-tight"
                          style={{ textShadow: '0 1px 0 rgba(255,255,255,0.8)' }}>
                          {offer.title || 'Special Offer'}
                        </span>
                        <span className="text-[8px] tracking-widest text-[#31111B]/35 font-mono uppercase shrink-0 pt-0.5">VOUCHER</span>
                      </div>

                      <span className="text-2xl font-serif font-bold text-[#31111B] block leading-none"
                        style={{ textShadow: '0 1px 2px rgba(255,255,255,0.7)' }}>
                        {offer.discount_type === 'PERCENTAGE' ? `${cleanDiscountVal}% OFF` : `₹${cleanDiscountVal} OFF`}
                      </span>
                    </div>

                    {/* Dashed Perforated Divider */}
                    <div className="relative flex items-center px-4 my-0">
                      <div className="flex-1 border-t border-dashed border-[#31111B]/10" />
                    </div>

                    {/* Bottom Strip */}
                    <div className="px-5 pt-2.5 pb-3.5 flex items-center justify-between">
                      {/* Coupon Code Pill */}
                      <div className="flex items-center gap-2">
                        <div className="px-3 py-1 rounded-md"
                          style={{ background: 'linear-gradient(135deg, #31111B 0%, #4a1825 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), 0 2px 6px rgba(0,0,0,0.25)' }}>
                          <code className="text-[10px] font-extrabold text-[#D4AF37] tracking-widest font-mono uppercase">{offer.code}</code>
                        </div>
                        {offer.min_purchase && parseFloat(offer.min_purchase) > 0 && (
                          <span className="text-[8px] text-[#31111B]/40 font-medium tracking-wide">
                            Min ₹{parseFloat(offer.min_purchase)}
                          </span>
                        )}
                      </div>

                      {/* CTA */}
                      <motion.div
                        animate={isCopied ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ duration: 0.3 }}
                        className={cn(
                          "flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest transition-all duration-300",
                          isCopied ? "text-green-600" : "text-[#31111B]/45 group-hover:text-[#31111B]/80"
                        )}
                      >
                        {isCopied
                          ? <><CheckCircle2 className="w-3 h-3" strokeWidth={2} /> Copied!</>
                          : <span>Tap to Apply →</span>
                        }
                      </motion.div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
