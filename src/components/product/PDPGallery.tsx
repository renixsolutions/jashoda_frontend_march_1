"use client";

import React, { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { Star, ChevronLeft, ChevronRight, Play } from "lucide-react";

export default function PDPGallery({
    images,
    videoUrl,
    rating,
    reviews,
}: {
    images: any[];
    videoUrl?: string;
    rating?: number;
    reviews?: number;
}) {
    const safeImagesInput = Array.isArray(images) ? images : [];
    const imageUrls = safeImagesInput
        .map((img) => (typeof img === "string" ? img : img?.url))
        .filter(Boolean);
    const safeImages = imageUrls.length > 0 ? imageUrls : ["/diamond-pendant.png"];
    const originalSlides = videoUrl ? [...safeImages, "__VIDEO__"] : safeImages;
    const originalTotal = originalSlides.length;

    const [current, setCurrent] = useState(0);
    const [playVideo, setPlayVideo] = useState(false);

    // If originalTotal is 1, we don't need any complex slideshow logic
    const isSingle = originalTotal === 1;

    // Build the slides array. If we have few slides (2, 3, 4), we repeat them to make at least 5 slides.
    // This allows the 3D coverflow/loop logic to work beautifully without gaps or sudden jumping slides.
    const allSlides = (() => {
        if (isSingle) return originalSlides;
        if (originalTotal === 2) {
            return [...originalSlides, ...originalSlides, ...originalSlides];
        }
        if (originalTotal === 3 || originalTotal === 4) {
            return [...originalSlides, ...originalSlides];
        }
        return originalSlides;
    })();

    const total = allSlides.length;

    // Track previous current to detect wrapping jumps
    const prevCurrentRef = React.useRef(current);
    useEffect(() => {
        prevCurrentRef.current = current;
    }, [current]);
    const prevCurrent = prevCurrentRef.current;

    const prev = useCallback(() => {
        if (isSingle) return;
        setPlayVideo(false);
        setCurrent((c) => (c - 1 + total) % total);
    }, [total, isSingle]);

    const next = useCallback(() => {
        if (isSingle) return;
        setPlayVideo(false);
        setCurrent((c) => (c + 1) % total);
    }, [total, isSingle]);

    useEffect(() => {
        if (isSingle) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "ArrowLeft") prev();
            if (e.key === "ArrowRight") next();
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [prev, next, isSingle]);

    // Responsive slide dimensions — vw-based so it fills full screen
    const SLIDE_W = 380;
    const SLIDE_H = 520;
    const STAGE_H = 580;

    const getStyle = (idx: number): React.CSSProperties => {
        if (isSingle) {
            return {
                position: "absolute",
                top: "50%",
                left: "50%",
                marginLeft: `-${SLIDE_W / 2}px`,
                marginTop: `-${SLIDE_H / 2}px`,
                zIndex: 50,
            };
        }

        // Current position relation
        let rel = idx - current;
        if (rel > total / 2) rel -= total;
        if (rel < -total / 2) rel += total;
        const abs = Math.abs(rel);

        if (abs > 2) return { display: "none" };

        // Previous position relation to detect wrapping jumps
        let prevRel = idx - prevCurrent;
        if (prevRel > total / 2) prevRel -= total;
        if (prevRel < -total / 2) prevRel += total;

        // Non-linear translateX so visual gaps are equal between all pairs
        // Calculated: center-half(190) + gap(40) + adj-half(148) = 378 → ~380
        // adj-right(380+148) + gap(40) + far-half(118) = 686 → ~690
        const absTranslate = abs === 0 ? 0 : abs === 1 ? 380 : 690;
        const translateX = rel > 0 ? absTranslate : rel < 0 ? -absTranslate : 0;
        const rotateY = rel * -28;
        const scale = abs === 0 ? 1 : abs === 1 ? 0.78 : 0.62;
        const opacity = abs === 0 ? 1 : abs === 1 ? 0.75 : 0.38;
        const zIndex = 50 - abs * 4;

        // Center = full vivid color; sides = desaturated + dimmed
        const filter =
            abs === 0
                ? "brightness(1) saturate(1) grayscale(0)"
                : abs === 1
                ? "brightness(0.75) saturate(0.25) grayscale(0.4)"
                : "brightness(0.5) saturate(0.1) grayscale(0.7)";

        // Disable transition if slide is wrapping/jumping across edges
        const isWrapping = Math.abs(rel - prevRel) > 1.5;
        const transition = isWrapping
            ? "none"
            : "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)";

        return {
            transform: `translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
            opacity,
            filter,
            zIndex,
            transition,
            position: "absolute",
            top: "50%",
            left: "50%",
            marginLeft: `-${SLIDE_W / 2}px`,
            marginTop: `-${SLIDE_H / 2}px`,
        };
    };

    return (
        <div className="w-full flex flex-col items-center select-none">

            {/* ── Full-width carousel stage ── */}
            <div
                className="relative w-full overflow-hidden"
                style={{ height: `${STAGE_H}px` }}
            >


                <div
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ perspective: "1100px", perspectiveOrigin: "50% 50%", zIndex: 30 }}
                >
                    {allSlides.map((slide, idx) => {
                        const isCenter = isSingle || idx === current;
                        const isVideo = slide === "__VIDEO__";

                        if (!isSingle) {
                            let realDiff = idx - current;
                            if (realDiff > total / 2) realDiff -= total;
                            if (realDiff < -total / 2) realDiff += total;
                            if (Math.abs(realDiff) > 2) return null;
                        }

                        return (
                            <div
                                key={idx}
                                style={getStyle(idx)}
                                onClick={() => {
                                    if (!isSingle && !isCenter) {
                                        setPlayVideo(false);
                                        setCurrent(idx);
                                    }
                                }}
                                className={!isSingle && !isCenter ? "cursor-pointer" : ""}
                            >
                                {/* Slide card — inline styles for border-radius to work with 3D transform */}
                                <div style={{
                                    width: `${SLIDE_W}px`,
                                    height: `${SLIDE_H}px`,
                                    position: "relative",
                                    borderRadius: "20px",
                                    overflow: "hidden",
                                    border: "1px solid rgba(0,0,0,0.06)",
                                    boxShadow: isCenter
                                        ? "0 24px 60px rgba(0,0,0,0.15)"
                                        : "0 8px 24px rgba(0,0,0,0.08)",
                                    background: "#ffffff",
                                }}>
                                    {isVideo ? (
                                        playVideo && isCenter ? (
                                            <video
                                                src={videoUrl}
                                                controls
                                                autoPlay
                                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                            />
                                        ) : (
                                            <div style={{
                                                width: "100%", height: "100%",
                                                display: "flex", flexDirection: "column",
                                                alignItems: "center", justifyContent: "center", gap: "16px"
                                            }}>
                                                {isCenter && (
                                                    <button
                                                        onClick={() => setPlayVideo(true)}
                                                        className="flex flex-col items-center gap-3 cursor-pointer group"
                                                    >
                                                        <div className="w-16 h-16 rounded-full bg-white/20 border border-white/30 flex items-center justify-center group-hover:bg-white/30 transition-all">
                                                            <Play className="w-7 h-7 text-white fill-white ml-1" />
                                                        </div>
                                                        <span className="text-white/60 text-xs tracking-widest uppercase font-light">Play Video</span>
                                                    </button>
                                                )}
                                            </div>
                                        )
                                    ) : (
                                        <Image
                                            src={slide as string}
                                            alt={`Product image ${idx + 1}`}
                                            fill
                                            className="object-cover"
                                            unoptimized={(slide as string).startsWith("http")}
                                            priority={idx === 0}
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Prev Arrow — premium luxury design */}
                {!isSingle && (
                    <button
                        onClick={prev}
                        className="absolute left-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 bg-white hover:bg-gray-900 border border-black/5 shadow-md hover:shadow-lg group active:scale-95"
                    >
                        <ChevronLeft className="w-5 h-5 text-gray-800 transition-colors duration-300 group-hover:text-white" />
                    </button>
                )}

                {/* Next Arrow — premium luxury design */}
                {!isSingle && (
                    <button
                        onClick={next}
                        className="absolute right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 bg-white hover:bg-gray-900 border border-black/5 shadow-md hover:shadow-lg group active:scale-95"
                    >
                        <ChevronRight className="w-5 h-5 text-gray-800 transition-colors duration-300 group-hover:text-white" />
                    </button>
                )}

                {/* Rating badge */}
                {(rating !== undefined || reviews !== undefined) && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                        style={{ background: "rgba(255,255,255,0.1)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.15)" }}>
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-medium text-white/90">
                            {rating ?? "0.0"}&nbsp;·&nbsp;{reviews ?? "0"} Reviews
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
