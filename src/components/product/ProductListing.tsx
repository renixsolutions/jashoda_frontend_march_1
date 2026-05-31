"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "@/components/ui/ProductCard";
import FilterTopBar from "./FilterTopBar";
import AdvertisingBanner from "./AdvertisingBanner";
import ChooseLook from "./ChooseLook";
import { ArrowRight, Search, ChevronDown } from "lucide-react";
import { api } from "@/lib/api";
import { Product } from "@/lib/mockData";
import { motion } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { useNavigation } from "@/contexts/NavigationContext";

// Animation Variants
const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function ProductListing() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const categoryQuery = searchParams.get('category') || undefined;
    const subcategoryQuery = searchParams.get('subcategory') || undefined;
    const occasionQuery = searchParams.get('occasion') || undefined;
    const genderQuery = searchParams.get('gender') || undefined;
    const minPriceQuery = searchParams.get('min') ? Number(searchParams.get('min')) : undefined;
    const maxPriceQuery = searchParams.get('max') ? Number(searchParams.get('max')) : undefined;
    const searchStr = searchParams.get('search') || undefined;
    const collectionQuery = searchParams.get('collection') || undefined;

    const { categories, genders, occasions } = useNavigation();

    // Helper to get labels for IDs or Slugs
    const getGenderLabel = (idOrSlug: string) => genders.find(g => String(g.id) === idOrSlug || g.slug === idOrSlug)?.name || idOrSlug;
    const getOccasionLabel = (idOrSlug: string) => occasions.find(o => String(o.id) === idOrSlug || o.slug === idOrSlug)?.name || idOrSlug;
    const getCategoryLabel = (idOrSlug: string) => categories.find(c => String(c.id) === idOrSlug || c.slug === idOrSlug)?.name || idOrSlug;

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    // Reset pagination and products when filters change
    useEffect(() => {
        setPage(1);
        setProducts([]);
        setHasMore(true);
    }, [categoryQuery, subcategoryQuery, occasionQuery, genderQuery, minPriceQuery, maxPriceQuery, searchStr, collectionQuery]);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const response = await api.getProducts({
                    page,
                    limit: 20,
                    category: categoryQuery,
                    subcategory: subcategoryQuery,
                    occasion: occasionQuery,
                    gender: genderQuery,
                    search: searchStr,
                    collection: collectionQuery,
                    minPrice: minPriceQuery,
                    maxPrice: maxPriceQuery
                });
                if (response.success) {
                    if (page === 1) {
                        setProducts(response.data);
                    } else {
                        setProducts(prev => [...prev, ...response.data]);
                    }

                    if (response.meta?.pagination) {
                        setHasMore(page < response.meta.pagination.totalPages);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [page, categoryQuery, subcategoryQuery, occasionQuery, genderQuery, minPriceQuery, maxPriceQuery, searchStr, collectionQuery]);

    const loadMore = () => {
        if (hasMore) {
            setPage(prev => prev + 1);
        }
    };

    // Group products by category for display
    const rings = products.filter(p => (p.category_name || p.category) === "Rings");
    const otherProducts = products.filter(p => (p.category_name || p.category) !== "Rings");
    const earrings = otherProducts.filter(p => (p.category_name || p.category) === "Earrings");
    const remaining = otherProducts.filter(p => (p.category_name || p.category) !== "Earrings");

    if (loading && page === 1) {
        return <div className="min-h-screen flex items-center justify-center p-20 text-[#832729]">Loading...</div>;
    }

    return (
        <div className="min-h-screen pt-1 md:pt-4 pb-24 px-4 md:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="flex flex-col md:flex-row md:justify-between items-start md:items-end mb-6 gap-4"
                >
                    <div className="w-full md:w-auto">
                        <h1 className="text-xl md:text-5xl font-serif text-[#111827] mb-1 uppercase tracking-wider">
                            {[
                                genderQuery && getGenderLabel(genderQuery),
                                occasionQuery && getOccasionLabel(occasionQuery),
                                (subcategoryQuery || categoryQuery) && getCategoryLabel((subcategoryQuery || categoryQuery)!)
                            ].filter(Boolean).join(' ') || "All Jewellery"}
                            <span className="text-[11px] md:text-lg text-[#111827]/50 align-middle ml-2 font-sans font-normal lowercase italic font-light italic">({products.length} results)</span>
                        </h1>
                    </div>

                    {/* <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-gray-50">
                        <span className="text-[#111827]/80 text-[10px] font-bold uppercase tracking-widest">Sort By:</span>
                        <div className="relative">
                            <select className="bg-white text-[#404040] border border-gray-100 rounded-lg px-4 py-2 text-[11px] font-bold appearance-none focus:outline-none cursor-pointer hover:border-[#111827] transition-all shadow-sm pr-9 h-9">
                                <option value="featured">Best Matches</option>
                                <option value="newest">Newest</option>
                                <option value="price-low">Price: Low to High</option>
                                <option value="price-high">Price: High to Low</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                        </div>
                    </div> */}
                </motion.div>

                {/* Top Filters */}
                <FilterTopBar />

                {/* dynamic Grid */}
                {products.length > 0 ? (
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate="show"
                        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-5 md:gap-x-5 md:gap-y-7"
                    >
                        {products.map((product) => (
                            <motion.div key={product.id} variants={item}>
                                <ProductCard product={{ ...product, image: product.images?.[0] || '/images/placeholder.jpg' }} />
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-20 text-center"
                    >
                        <div className="mb-6 inline-flex items-center justify-center w-20 h-20 rounded-full bg-rose-50 text-[#832729]">
                           <Search className="w-10 h-10" />
                        </div>
                        <h3 className="text-2xl font-serif text-charcoal mb-2">No products found</h3>
                        <p className="text-gray-500 max-w-md mx-auto">
                            We couldn't find any products matching your current filters. 
                            Try broadening your search or resetting the filters.
                        </p>
                        <button 
                            onClick={() => router.push('/shop')}
                            className="mt-8 text-[#832729] font-semibold hover:underline"
                        >
                            Reset all filters
                        </button>
                    </motion.div>
                )}

                {/* Pagination / Load More */}
                {hasMore && (
                    <div className="mt-16 flex justify-center">
                        <button
                            onClick={loadMore}
                            className="flex items-center gap-2 px-10 py-3 rounded-full border border-[#832729] text-[#832729] hover:bg-[#832729] hover:text-white transition-all font-medium tracking-wide uppercase text-sm"
                        >
                            {loading ? 'Loading...' : <>Load More <ArrowRight className="w-4 h-4 ml-1" /></>}
                        </button>
                    </div>
                )}
                {/* Choose Your Look Section */}
                <ChooseLook />
            </div>
        </div>
    );
}
