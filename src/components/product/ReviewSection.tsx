"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Star, MessageSquare, CheckCircle2, AlertCircle, Upload, X, Film, Image as ImageIcon, Play, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";



export default function ReviewSection({ productId, horizontal = false }: { productId: string | number, horizontal?: boolean }) {
    const router = useRouter();
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [eligibility, setEligibility] = useState<{ eligible: boolean, reason?: string } | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadedMedia, setUploadedMedia] = useState<{ url: string; type: string }[]>([]);
    const [selectedMedia, setSelectedMedia] = useState<{ url: string; type: string } | null>(null);
    const [currentPage, setCurrentPage] = useState(1);

    const scrollRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);
    const scrollPosRef = useRef(0);

    useEffect(() => {
        // Only run auto-scroll if reviews are loaded and the user is not hovering/touching
        if (loading || reviews.length === 0 || isHovered) return;
        
        // Ensure marquee only runs on mobile
        if (window.innerWidth >= 768) return;

        let animationFrameId: number;
        const scrollAmount = 0.5; // Butter-smooth marquee speed

        const autoScroll = () => {
            if (!scrollRef.current) return;
            const el = scrollRef.current;
            
            // We duplicated the content 4 times, so single set width is scrollWidth / 4
            const singleSetWidth = el.scrollWidth / 4;

            // Dynamically sync scrollPosRef if manual drag/scroll occurred
            if (Math.abs(scrollPosRef.current - el.scrollLeft) > 15) {
                scrollPosRef.current = el.scrollLeft;
            }

            scrollPosRef.current += scrollAmount;

            if (scrollPosRef.current >= singleSetWidth) {
                scrollPosRef.current -= singleSetWidth;
                el.scrollLeft = scrollPosRef.current;
            } else {
                el.scrollLeft = scrollPosRef.current;
            }
            
            animationFrameId = requestAnimationFrame(autoScroll);
        };

        animationFrameId = requestAnimationFrame(autoScroll);
        return () => cancelAnimationFrame(animationFrameId);
    }, [loading, reviews.length, isHovered]);

    const scroll = (direction: "left" | "right") => {
        if (scrollRef.current) {
            const { scrollLeft } = scrollRef.current;
            const offset = direction === "left" ? -400 : 400;
            scrollRef.current.scrollTo({
                left: scrollLeft + offset,
                behavior: "smooth"
            });
        }
    };

    useEffect(() => {
        fetchReviews();
        checkEligibility();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const res = await api.getProductReviews(productId);
            if (res.success) {
                setReviews(res.data.reviews || []);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const checkEligibility = async () => {
        try {
            const res = await api.checkReviewEligibility(productId);
            if (res.success) {
                setEligibility(res.data);
            }
        } catch (error) {
            // Probably not logged in
            setEligibility({ eligible: false, reason: 'unauthorized' });
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        if (uploadedMedia.length + files.length > 5) {
            toast.error("You can only upload up to 5 items");
            return;
        }

        setUploading(true);
        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const res = await api.uploadReviewMedia(file);
                if (res.success) {
                    setUploadedMedia(prev => [...prev, { url: res.data.url, type: res.data.type }]);
                }
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to upload file");
        } finally {
            setUploading(false);
        }
    };

    const removeMedia = (index: number) => {
        setUploadedMedia(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error("Please select a rating");
            return;
        }
        setSubmitting(true);
        try {
            const res = await api.submitReview(productId, {
                rating,
                review_description: comment,
                media: uploadedMedia
            });
            if (res.success) {
                toast.success("Review submitted! It will be visible after approval.");
                setComment("");
                setRating(0);
                setUploadedMedia([]);
                setShowForm(false);
                setEligibility({ eligible: false, reason: 'already_reviewed' });
                fetchReviews();
                setCurrentPage(1); // Reset page to view latest review
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to submit review");
        } finally {
            setSubmitting(false);
        }
    };

    // Dynamic stats computation
    const totalReviews = reviews.length;
    const avgRatingNum = totalReviews > 0
        ? reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / totalReviews
        : 0;
    const avgRatingFormatted = avgRatingNum.toFixed(1);

    const ratingCounts = [5, 4, 3, 2, 1].map(stars => {
        const count = reviews.filter(r => Number(r.rating) === stars).length;
        return {
            stars,
            count,
            percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0
        };
    });

    // Pagination setup
    const pageSize = 4;
    const totalPages = Math.ceil(totalReviews / pageSize);
    const displayedReviews = reviews.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    if (loading) return (
        <div className="py-16 flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-gray-100 border-t-[#832729] rounded-full animate-spin"></div>
            <p className="text-xs text-gray-400 font-medium tracking-widest uppercase">Loading customer feedback...</p>
        </div>
    );

    return (
        <div className="space-y-12 py-4 font-sans select-none">
            {/* Section Header */}
            <div className="text-center max-w-xl mx-auto space-y-3">
                <h2 className="text-3xl md:text-4xl font-serif italic font-light text-[#31111B] tracking-wider uppercase">
                    Customer Reviews
                </h2>
                <div className="w-12 h-[1px] bg-[#D4AF37] mx-auto"></div>
                <p className="text-xs text-gray-500 font-sans tracking-widest uppercase">
                    Real photos and verified experiences from our clients
                </p>
            </div>



            {/* Eligibility Context Notices */}
            {!showForm && eligibility && !eligibility.eligible && (
                <div className="animate-in fade-in duration-300">
                    {eligibility.reason === 'purchase_required' && (
                        <div className="bg-amber-50/50 border border-[#C5A059]/25 p-4 rounded-2xl flex items-center gap-3 text-amber-900 text-[11px] font-medium max-w-xl mx-auto shadow-xs font-sans">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                            <p className="uppercase tracking-wider">Exclusive access: Only verified purchasers of this item can submit a public review.</p>
                        </div>
                    )}
                    {eligibility.reason === 'login_required' && (
                        <div className="bg-[#FCFAF6] border border-[#C5A059]/25 p-4 rounded-2xl flex items-center gap-3 text-[#31111B] text-[11px] font-medium max-w-xl mx-auto shadow-xs font-sans">
                            <AlertCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                            <p className="uppercase tracking-wider">Please sign in to your Jashoda account to post a certified customer review.</p>
                        </div>
                    )}
                    {eligibility.reason === 'already_reviewed' && (
                        <div className="bg-green-50/50 border border-green-200/60 p-4 rounded-2xl flex items-center gap-3 text-green-900 text-[11px] font-medium max-w-xl mx-auto shadow-xs font-sans">
                            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                            <p className="uppercase tracking-wider">You have successfully submitted your review for this masterpiece. Thank you!</p>
                        </div>
                    )}
                </div>
            )}

            {/* Expansible Write Review Form Container */}
             {showForm && eligibility?.eligible && (
                <form onSubmit={handleSubmit} className="bg-white border border-[#C5A059]/20 p-6 md:p-8 rounded-3xl space-y-6 shadow-[0_12px_40px_rgba(49,17,27,0.06)] animate-in fade-in slide-in-from-top-4 duration-400 max-w-3xl mx-auto">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                        <h4 className="font-serif italic font-bold text-[#31111B] text-base uppercase tracking-wider">Craft Your Experience</h4>
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Star Selector */}
                    <div className="space-y-2 text-center">
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest font-sans">Select Overall Rating</label>
                        <div className="flex justify-center gap-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    className="p-2 focus:outline-none transition-all duration-150 hover:scale-110 active:scale-95 cursor-pointer"
                                >
                                    <Star
                                        className={cn(
                                            "w-10 h-10 transition-colors duration-200",
                                            (hover || rating) >= star
                                                ? "text-[#D4AF37] fill-[#D4AF37] drop-shadow-[0_1px_4px_rgba(212,175,55,0.3)]"
                                                : "text-gray-200"
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                        {rating > 0 && (
                            <span className="inline-block px-3 py-1 bg-amber-50/50 text-[#C5A059] text-[10px] font-bold tracking-widest uppercase rounded-full border border-[#C5A059]/20 animate-in zoom-in-95 duration-200">
                                {rating} out of 5 Stars
                            </span>
                        )}
                    </div>

                    {/* Review Description Textarea */}
                    <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider font-sans">Detailed Description</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Share specific details on craftsmanship, comfort, finishing, and packaging..."
                            className="w-full min-h-[130px] p-4 rounded-2xl border border-gray-200 text-xs text-gray-800 placeholder:text-gray-400 focus:ring-4 focus:ring-[#31111B]/5 focus:border-[#31111B] outline-none transition-all resize-none shadow-xs bg-gray-50/30 focus:bg-white"
                            required
                        />
                    </div>

                    {/* Multi-Media Uploader Grid */}
                    <div className="space-y-2 bg-[#FCFAF6] p-4 rounded-2xl border border-[#C5A059]/15">
                        <div className="flex justify-between items-center">
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider font-sans flex items-center gap-1.5">
                                <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
                                Attach Media
                            </label>
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest bg-white px-2 py-0.5 rounded border border-gray-200/60">
                                {uploadedMedia.length} / 5 items
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                            {uploadedMedia.map((item, index) => (
                                <div key={index} className="relative aspect-square rounded-xl overflow-hidden group bg-white border border-gray-200 shadow-xs">
                                    {item.type === 'video' ? (
                                        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 relative">
                                            <Film className="w-6 h-6 text-white/40 absolute top-2 left-2" />
                                            <Play className="w-8 h-8 text-white fill-white shadow-md z-10" />
                                            <span className="absolute bottom-1 text-[9px] font-bold text-white tracking-widest bg-black/60 px-1.5 py-0.5 rounded">VIDEO</span>
                                        </div>
                                    ) : (
                                        <img src={api.getMediaUrl(item.url)} alt="Uploaded preview" className="w-full h-full object-cover" />
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeMedia(index)}
                                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-90 hover:opacity-100 transition-all scale-90 hover:scale-100 shadow-md cursor-pointer"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {uploadedMedia.length < 5 && (
                                <label className="aspect-square flex flex-col items-center justify-center border border-dashed border-[#C5A059]/40 rounded-xl cursor-pointer hover:border-[#31111B] hover:bg-[#31111B]/5 transition-all group bg-white">
                                    <Upload className="w-6 h-6 text-gray-400 group-hover:text-[#31111B] transition-colors mb-1" />
                                    <span className="text-[9px] font-bold text-gray-500 uppercase group-hover:text-[#31111B] transition-colors">Select File</span>
                                    <input
                                        type="file"
                                        accept="image/*,video/*,.heic,.heif"
                                        multiple
                                        className="hidden"
                                        onChange={handleFileSelect}
                                        disabled={uploading}
                                    />
                                </label>
                            )}
                        </div>

                        {uploading && (
                            <div className="flex items-center gap-2 pt-2 animate-pulse">
                                <div className="w-3 h-3 bg-[#D4AF37] rounded-full animate-ping"></div>
                                <p className="text-[10px] text-[#31111B] font-bold uppercase tracking-widest">Uploading files securely...</p>
                            </div>
                        )}
                        <p className="text-[9px] text-gray-400 leading-normal uppercase tracking-wider pt-1">
                            Supports images (JPG, PNG) or short review videos up to 20MB. Highlight closeups of jewelry setting and polish.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowForm(false)}
                            className="rounded-xl px-6 font-bold text-xs uppercase tracking-widest cursor-pointer border-gray-200 hover:bg-gray-50"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={submitting || rating === 0}
                            className="bg-[#31111B] text-[#D4AF37] border border-[#C5A059]/20 hover:bg-[#4a1825] px-8 py-5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-[#31111B]/10 transition-all duration-300 cursor-pointer"
                        >
                            {submitting ? 'Submitting Review...' : 'Post Authenticated Review'}
                        </Button>
                    </div>
                </form>
            )}

            {/* Beautiful Premium Clutch-Style Review Slider */}
            <div className="w-full relative py-2">
                <div
                    ref={scrollRef}
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                    onTouchStart={() => setIsHovered(true)}
                    onTouchEnd={() => setIsHovered(false)}
                    className="flex overflow-x-auto gap-6 no-scrollbar pb-8 -mx-4 px-4"
                    style={{ WebkitOverflowScrolling: "touch" }}
                >
                    {/* Render 4 copies for seamless infinite scroll on mobile, but hide copies on desktop */}
                    {[0, 1, 2, 3].map((copyIdx) => (
                        <React.Fragment key={`copy-${copyIdx}`}>
                            {/* 1. Jashoda Jewels Brand Trust Card */}
                            <div className={cn(
                                "min-w-[260px] md:min-w-[340px] max-w-[280px] md:max-w-[350px] h-[320px] md:h-[400px] rounded-[32px] bg-gradient-to-b from-[#FFFDF0] via-[#FFCD4B] to-[#FF8E00] p-6 md:p-8 flex flex-col justify-between shadow-[0_20px_50px_rgba(255,142,0,0.15)] relative overflow-hidden shrink-0 group",
                                copyIdx > 0 ? "md:hidden" : ""
                            )}>
                                {/* Micro gold flakes background accent */}
                                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_20%,transparent_20%)] [background-size:16px_16px]"></div>
                                
                                <div className="space-y-3 md:space-y-4 relative z-10 text-center flex flex-col items-center">
                                    <span className="text-[9px] md:text-[10px] font-sans font-extrabold uppercase tracking-[0.3em] text-[#804c00]">Masterpieces</span>
                                    <h3 className="text-2xl md:text-3xl font-serif font-black text-gray-900 tracking-wide mt-1 md:mt-2">Jashoda</h3>
                                    <div className="flex gap-1 mt-1 md:mt-2 justify-center">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                            <Star key={s} className="w-4 h-4 md:w-5 md:h-5 text-[#FF5C5C] fill-[#FF5C5C]" />
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col items-center justify-center relative z-10">
                                    {eligibility?.eligible ? (
                                        <button
                                            type="button"
                                            onClick={() => setShowForm(true)}
                                            className="px-6 py-3 md:px-8 md:py-3.5 bg-black hover:bg-gray-900 text-white rounded-full text-[10px] md:text-xs font-bold uppercase tracking-widest transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
                                        >
                                            Write a Review
                                        </button>
                                    ) : (
                                        <span className="px-4 py-2 md:px-6 md:py-2.5 bg-black/5 text-gray-900/60 rounded-full text-[8px] md:text-[9px] font-bold uppercase tracking-widest border border-black/5 font-sans">
                                            Verified Purchases Only
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col items-center relative z-10 mt-2">
                                    <div className="flex items-center gap-1.5 justify-center">
                                        <span className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-black flex items-center justify-center text-white font-serif font-extrabold text-[8px] md:text-[10px]">J</span>
                                        <span className="text-[10px] md:text-xs font-bold text-gray-900 uppercase tracking-widest">
                                            {totalReviews} Verified {totalReviews === 1 ? 'Review' : 'Reviews'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* 2. Review Cards */}
                            {reviews.length > 0 ? (
                                reviews.map((review, idx) => {
                                    const hasMedia = review.media && review.media.length > 0;
                                    
                                    if (hasMedia) {
                                        return (
                                            <div
                                                key={`review-${copyIdx}-${idx}`}
                                                className={cn(
                                                    "min-w-[260px] md:min-w-[380px] max-w-[280px] md:max-w-[400px] h-[320px] md:h-[400px] rounded-[32px] relative shrink-0 overflow-hidden shadow-[0_15px_45px_rgba(49,17,27,0.08)] border border-white/5 transition-all duration-700 group hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(49,17,27,0.15)]",
                                                    copyIdx > 0 ? "md:hidden" : ""
                                                )}
                                            >
                                                {/* Background Media covering 100% of card */}
                                                {review.media[0].type === 'video' ? (
                                                    <video 
                                                        src={api.getMediaUrl(review.media[0].url)} 
                                                        className="absolute inset-0 w-full h-full object-cover rounded-[32px]" 
                                                        autoPlay 
                                                        muted 
                                                        loop 
                                                        playsInline 
                                                    />
                                                ) : (
                                                    <img 
                                                        src={api.getMediaUrl(review.media[0].url)} 
                                                        alt="Review background" 
                                                        className="absolute inset-0 w-full h-full object-cover rounded-[32px] transition-transform duration-[1200ms] ease-out group-hover:scale-105" 
                                                    />
                                                )}
                                                
                                                {/* Seamless Luxury Brand Vignette Gradient (fades from transparent-plum to deep rich brand-plum) */}
                                                <div className="absolute inset-0 bg-gradient-to-b from-[#31111B]/10 via-[#31111B]/50 to-[#1d070f]/98 rounded-[32px] z-1 transition-all duration-500 group-hover:via-[#31111B]/40 group-hover:to-[#120308]/100"></div>

                                                {/* Floating Glass Top Bar */}
                                                <div className="absolute top-4 left-4 right-4 md:top-6 md:left-6 md:right-6 z-10 flex justify-between items-center bg-black/25 backdrop-blur-md px-3 py-2 md:px-4 md:py-2.5 rounded-full border border-white/10 shadow-xs">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="w-4 h-4 md:w-4.5 md:h-4.5 rounded-full bg-[#D4AF37] flex items-center justify-center text-[#31111B] font-serif font-extrabold text-[7px] md:text-[8px] shrink-0">J</span>
                                                        <div className="flex gap-0.5">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star key={i} className={cn("w-2.5 h-2.5 md:w-3 md:h-3", i < review.rating ? "text-[#FFD700] fill-[#FFD700]" : "text-white/20")} />
                                                            ))}
                                                        </div>
                                                        <span className="text-[9px] md:text-[10px] font-bold text-white ml-0.5">{Number(review.rating).toFixed(1)}</span>
                                                    </div>
                                                    {review.is_verified_purchase && (
                                                        <span className="text-[6px] md:text-[7px] bg-[#D4AF37] text-[#31111B] px-2 py-1 md:px-2.5 md:py-1 rounded-full font-bold uppercase tracking-wider shadow-2xs">
                                                            Verified
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Seamless Text overlay on bottom */}
                                                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-8 z-10 space-y-3 md:space-y-4 flex flex-col justify-end h-[180px] md:h-[210px]">
                                                    {/* Luxury italicized quote */}
                                                    <p className="text-white/95 leading-relaxed text-[11px] md:text-sm font-serif italic line-clamp-3 pl-1 select-none">
                                                        "{review.review_description}"
                                                    </p>
                                                    
                                                    {/* Subtle golden divider line */}
                                                    <div className="h-[1px] bg-[#C5A059]/20 w-full"></div>
                                                    
                                                    <div className="flex justify-between items-center">
                                                        <div className="space-y-0.5">
                                                            <h5 className="font-bold text-[#D4AF37] text-[10px] md:text-[11px] tracking-widest uppercase">{review.user_name || 'Verified Client'}</h5>
                                                            <p className="text-[7px] md:text-[8px] font-sans text-white/40 uppercase tracking-[0.2em] font-medium">
                                                                Verified Buyer • {new Date(review.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                                                            </p>
                                                        </div>
                                                        
                                                        {/* Action to view media fullscreen in lightbox overlay */}
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedMedia(review.media[0])}
                                                            className="w-7 h-7 md:w-9 md:h-9 rounded-full border border-white/25 shadow-lg cursor-pointer hover:scale-105 active:scale-95 transition-all bg-white/10 flex items-center justify-center text-white shrink-0 hover:bg-[#D4AF37] hover:text-[#31111B] hover:border-transparent backdrop-blur-md"
                                                        >
                                                            <Maximize2 className="w-3 h-3 md:w-3.5 md:h-3.5 stroke-[2.5px]" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    }

                                    // Text-only standard luxury card
                                    return (
                                        <div
                                            key={`review-${copyIdx}-${idx}`}
                                            className={cn(
                                                "min-w-[260px] md:min-w-[380px] max-w-[280px] md:max-w-[400px] h-[320px] md:h-[400px] rounded-[32px] bg-[#F4F5F6] p-6 md:p-8 flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.02)] border border-gray-100/50 relative shrink-0 hover:shadow-[0_20px_50px_rgba(49,17,27,0.06)] transition-all duration-500 group hover:scale-[1.02]",
                                                copyIdx > 0 ? "md:hidden" : ""
                                            )}
                                        >
                                            {/* Top Header */}
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-1.5 md:gap-2">
                                                    <span className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-[#31111B] flex items-center justify-center text-[#D4AF37] font-serif font-extrabold text-[8px] md:text-[9px] shrink-0">J</span>
                                                    <div className="flex gap-0.5">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} className={cn("w-2.5 h-2.5 md:w-3.5 md:h-3.5", i < review.rating ? "text-[#FF5C5C] fill-[#FF5C5C]" : "text-gray-200")} />
                                                        ))}
                                                    </div>
                                                    <span className="text-[10px] md:text-xs font-bold text-gray-800 ml-1">{Number(review.rating).toFixed(1)}</span>
                                                </div>
                                                {review.is_verified_purchase && (
                                                    <span className="text-[7px] md:text-[8px] bg-green-100/60 text-green-700 px-2 py-1 md:px-2.5 md:py-1 rounded-full font-bold uppercase tracking-wider shrink-0">
                                                        Verified
                                                    </span>
                                                )}
                                            </div>

                                            {/* Quote Content */}
                                            <div className="flex-1 flex flex-col justify-center py-4 md:py-6 select-none">
                                                <p className="text-[#31111B] leading-relaxed text-xs md:text-sm lg:text-lg font-serif italic line-clamp-8 pl-1">
                                                    "{review.review_description}"
                                                </p>
                                            </div>

                                            {/* Footer (Name & Details) */}
                                            <div className="flex justify-between items-end border-t border-gray-200/50 pt-3 md:pt-4 mt-2">
                                                <div className="space-y-1">
                                                    <h5 className="font-bold text-gray-900 text-[10px] md:text-xs tracking-widest uppercase">{review.user_name || 'Verified Client'}</h5>
                                                    <p className="text-[8px] md:text-[9px] font-sans text-gray-400 uppercase tracking-widest font-medium">
                                                        Verified Buyer • {new Date(review.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className={cn(
                                    "min-w-[260px] md:min-w-[380px] max-w-[280px] md:max-w-[400px] h-[320px] md:h-[400px] rounded-[32px] bg-[#F4F5F6] p-6 md:p-8 flex flex-col justify-center items-center text-center border border-gray-100/50 relative shrink-0 shadow-[0_10px_30px_rgba(0,0,0,0.02)]",
                                    copyIdx > 0 ? "md:hidden" : ""
                                )}>
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center mb-2 md:mb-3 shadow-xs border border-gray-200/30">
                                        <MessageSquare className="w-4 h-4 md:w-5 md:h-5 text-gray-300" />
                                    </div>
                                    <h5 className="text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest">No reviews yet</h5>
                                    <p className="text-[9px] md:text-[11px] text-gray-400 mt-1 max-w-[240px] uppercase tracking-wider leading-relaxed">
                                        Be the first verified buyer to leave feedback for this masterpiece!
                                    </p>
                                </div>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                {/* Left/Right scroll navigation arrows under the slider */}
                <div className="flex justify-center items-center gap-3 pt-4">
                    <button
                        type="button"
                        onClick={() => scroll('left')}
                        className="w-10 h-10 rounded-full border border-gray-200/80 flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all cursor-pointer shadow-xs bg-white"
                    >
                        <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    <button
                        type="button"
                        onClick={() => scroll('right')}
                        className="w-10 h-10 rounded-full border border-gray-200/80 flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all cursor-pointer shadow-xs bg-white"
                    >
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                    </button>
                </div>
            </div>

            {/* Elite Media Lightbox Overlay */}
            {selectedMedia && (
                <div
                    className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300"
                    onClick={() => setSelectedMedia(null)}
                >
                    <button
                        className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20"
                        onClick={() => setSelectedMedia(null)}
                        aria-label="Close Lightbox"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div
                        className="relative max-w-5xl w-full max-h-full flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {selectedMedia.type === 'video' ? (
                            <video
                                src={api.getMediaUrl(selectedMedia.url)}
                                className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl border border-white/10"
                                controls
                                autoPlay
                                playsInline
                            />
                        ) : (
                            <img
                                src={api.getMediaUrl(selectedMedia.url)}
                                alt="Expanded view"
                                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
