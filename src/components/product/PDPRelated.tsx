"use client";

import React from "react";
import { Product } from "@/lib/mockData";
import { api } from "@/lib/api";
import ProductCard from "@/components/ui/ProductCard";

interface PDPRelatedProps {
    currentProduct: Product;
}

export default function PDPRelated({ currentProduct }: PDPRelatedProps) {
    const [relatedProducts, setRelatedProducts] = React.useState<Product[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const fetchRelated = async () => {
            setLoading(true);
            try {
                const catId = currentProduct.categoryId || (currentProduct as any).category;
                const subId = currentProduct.subcategoryId || (currentProduct as any).subcategory;
                const gender = (currentProduct as any).gender;

                let results: Product[] = [];

                // Helper to add products to results uniquely
                const addUniqueProducts = (newProducts: Product[]) => {
                    const filtered = newProducts.filter(p =>
                        String(p.id) !== String(currentProduct.id) &&
                        !results.some(r => String(r.id) === String(p.id))
                    );
                    results = [...results, ...filtered];
                };

                // Priority 1: Same subcategory + Same Gender
                if (subId && gender) {
                    const res = await api.getProducts({
                        subcategory: String(subId),
                        gender: String(gender),
                        limit: 5
                    });
                    if (res.success) addUniqueProducts(res.data);
                }

                // Priority 2: Same subcategory (any gender)
                if (results.length < 4 && subId) {
                    const res = await api.getProducts({
                        subcategory: String(subId),
                        limit: 5
                    });
                    if (res.success) addUniqueProducts(res.data);
                }

                // Priority 3: Same category + Same Gender
                if (results.length < 4 && catId && gender) {
                    const res = await api.getProducts({
                        category: String(catId),
                        gender: String(gender),
                        limit: 5
                    });
                    if (res.success) addUniqueProducts(res.data);
                }

                // Priority 4: Same category (any gender)
                if (results.length < 4 && catId) {
                    const res = await api.getProducts({
                        category: String(catId),
                        limit: 10
                    });
                    if (res.success) addUniqueProducts(res.data);
                }

                setRelatedProducts(results.slice(0, 4));
            } catch (error) {
                console.error("Failed to fetch related products:", error);
                setRelatedProducts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchRelated();
    }, [currentProduct.id, (currentProduct as any).categoryId, (currentProduct as any).category, (currentProduct as any).subcategoryId, (currentProduct as any).subcategory, (currentProduct as any).gender]);

    if (!loading && relatedProducts.length === 0) return null;

    return (
        <div className="py-16">
            <div className="flex flex-col items-center justify-center mb-8 text-center w-full">
                <span className="text-[10px] font-sans tracking-[0.25em] uppercase font-bold text-[#C5A059] mb-1.5">Curated Suggestions</span>
                <h2 className="text-2xl md:text-3xl font-serif text-[#31111B]">You May Also Like</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-5 md:gap-x-5 md:gap-y-7">
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="animate-pulse">
                            <div className="bg-gray-100 aspect-square mb-4 rounded-lg"></div>
                            <div className="h-4 bg-gray-100 w-3/4 mb-2"></div>
                            <div className="h-4 bg-gray-100 w-1/2"></div>
                        </div>
                    ))
                ) : (
                    relatedProducts.map((product) => (
                        <div key={product.id}>
                            <ProductCard product={product} />
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
