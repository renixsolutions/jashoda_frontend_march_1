import React from "react";
import { Metadata } from "next";
import PDPGallery from "@/components/product/PDPGallery";
import PDPInfo from "@/components/product/PDPInfo";
import PDPTabs from "@/components/product/PDPTabs";
import PDPRelated from "@/components/product/PDPRelated";
import ReviewSection from "@/components/product/ReviewSection";
import GlobalBreadcrumb from "@/components/layout/GlobalBreadcrumb";
import FloatingPDPBar from "@/components/product/FloatingPDPBar";

export const metadata: Metadata = {
    title: "Product Details | Jashoda Jewels",
    description: "View product details and explore our collection.",
};

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    let product = null;
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1"}/products/${id}`,
            { cache: "no-store" }
        );
        if (res.ok) {
            const json = await res.json();
            product = json.data;
        }
    } catch (e) {
        console.error("Failed to fetch product:", e);
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-20 text-center">
                <h2 className="text-2xl font-serif text-gray-800 mb-4">Product Not Found</h2>
                <p className="text-gray-400 mb-8 text-sm">We couldn&apos;t find the product you&apos;re looking for.</p>
                <a
                    href="/shop"
                    className="px-8 py-3 bg-gray-900 text-white rounded-full text-xs font-medium uppercase tracking-widest hover:bg-gray-700 transition-all"
                >
                    Return to Shop
                </a>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen">
            <main className="pb-24">

                {/* ── Product Header (Name & Purity/Material) — Center-aligned & enhanced ── */}
                <div className="container mx-auto px-4 lg:px-6 pt-8 pb-4 text-center flex flex-col items-center">
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif italic font-light text-gray-900 tracking-wide leading-tight max-w-4xl">
                        {product.name}
                    </h1>
                    
                    {/* Elegant custom jewelry accent divider */}
                    <div className="w-12 h-[1px] bg-[#702540]/25 my-3.5" />
                    
                    <div className="text-[10px] md:text-xs font-bold tracking-[0.25em] text-[#702540] uppercase">
                        {product.purity ? `${product.purity} ` : ''}{product.metal_type || product.metalType || '925 Silver'}
                    </div>
                </div>

                {/* ── 3D COVERFLOW GALLERY — shifted upward ── */}
                <div className="w-full mt-1">
                    <PDPGallery
                        images={product.images || []}
                        videoUrl={product.video_url}
                        rating={product.average_rating}
                        reviews={product.review_count}
                    />
                </div>

                {/* ── PRODUCT DETAILS & SPECS — full-width premium asymmetrical 2-column grid ── */}
                <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 mt-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* Left Side Column: Product Info, Size Selector, Specifications & Description */}
                        <div className="lg:col-span-7 bg-white border border-gray-100/90 shadow-[0_4px_30px_rgba(0,0,0,0.03)] rounded-3xl p-6 md:p-10">
                            <PDPInfo product={product} />
                        </div>

                        {/* Right Side Column: Dynamic Delivery Verification & Luxury Services Tabs */}
                        <div className="lg:col-span-5 bg-white border border-gray-100/90 shadow-[0_4px_30px_rgba(0,0,0,0.03)] rounded-3xl p-6 md:p-8">
                            <PDPTabs product={product} />
                        </div>
                    </div>
                </div>

                {/* ── REVIEWS — full-width alignment ── */}
                <section className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 mt-20 pt-16 border-t border-gray-100 mb-20">
                    <div className="w-full">
                        <ReviewSection productId={product.id} />
                    </div>
                </section>

                {/* ── RELATED PRODUCTS ── */}
                <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
                    <PDPRelated currentProduct={product} />
                </div>

                {/* ── FLOATING QUICK ACTIONS BAR (Scroll Triggered) ── */}
                <FloatingPDPBar product={product} />

            </main>
        </div>
    );
}
