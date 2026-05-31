"use client";

import React from "react";
import { useRouter, usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function GlobalBreadcrumb() {
    const router = useRouter();
    const pathname = usePathname();

    // Do not show on home page
    if (pathname === "/") return null;

    return (
        <div className="pt-6 md:pt-8 pb-2 relative z-10 w-full flex items-center justify-start">
            <div className="inline-flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-full p-1 shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all">
                <button 
                    type="button"
                    onClick={() => router.back()}
                    aria-label="Go back"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] md:text-xs font-bold tracking-widest uppercase text-gray-500 hover:text-[#702540] hover:bg-white hover:shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#702540]/20"
                >
                    <ChevronLeft className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    Back
                </button>
                
                <div className="w-[1px] h-4 bg-gray-200" aria-hidden="true"></div>
                
                <button 
                    type="button"
                    onClick={() => router.forward()}
                    aria-label="Go forward"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[10px] md:text-xs font-bold tracking-widest uppercase text-gray-500 hover:text-[#702540] hover:bg-white hover:shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#702540]/20"
                >
                    Forward
                    <ChevronRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </button>
            </div>
        </div>
    );
}
