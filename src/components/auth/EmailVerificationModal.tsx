"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { useLenis } from 'lenis/react';

interface EmailVerificationModalProps {
    isOpen: boolean;
    onClose: () => void;
    email: string;
}

export default function EmailVerificationModal({ isOpen, onClose, email }: EmailVerificationModalProps) {
    const [isSending, setIsSending] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const lenis = useLenis();

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
            if (lenis) lenis.stop();
        } else {
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            if (lenis) lenis.start();
        }
        return () => {
            document.body.style.overflow = '';
            document.documentElement.style.overflow = '';
            if (lenis) lenis.start();
        };
    }, [isOpen, lenis]);

    const handleResend = async () => {
        setIsSending(true);
        try {
            await authApi.resendVerification();
            setIsSent(true);
            toast.success("Verification email sent!");
        } catch (error: any) {
            toast.error(error.message || "Failed to send verification email");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-[#31111B]/40 backdrop-blur-sm"
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-[#FAFAFA] rounded-[24px] shadow-[0_10px_40px_rgba(49,17,27,0.1)] border border-[#31111B]/10 overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="p-8 text-center overflow-y-auto custom-scrollbar">
                            <button 
                                onClick={onClose}
                                className="absolute top-4 right-4 p-2 text-[#31111B]/40 hover:text-[#31111B] hover:bg-[#31111B]/5 rounded-full transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <div className="w-16 h-16 bg-[#C5A059]/10 border border-[#C5A059]/20 shadow-inner rounded-full flex items-center justify-center mx-auto mb-6">
                                <Mail className="w-7 h-7 text-[#C5A059]" strokeWidth={1} />
                            </div>

                            <h2 className="text-2xl font-serif text-[#31111B] mb-3 tracking-wide">Email Verification Required</h2>
                            <p className="text-[#31111B]/60 mb-8 font-light leading-relaxed">
                                To ensure secure transactions, we require you to verify your email address <strong>{email}</strong> before placing an order.
                            </p>

                            {isSent ? (
                                <div className="bg-emerald-50/50 border border-emerald-100/50 rounded-xl p-4 mb-8 flex items-start gap-3 text-left">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" strokeWidth={1.5} />
                                    <div>
                                        <p className="text-sm font-medium text-[#31111B]">Verification Link Sent</p>
                                        <p className="text-xs text-[#31111B]/70 font-light">Please check your inbox and click the link to verify your account. You can then refresh this page to proceed.</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-[#C5A059]/5 border border-[#C5A059]/20 rounded-xl p-4 mb-8 flex items-start gap-3 text-left">
                                    <AlertCircle className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" strokeWidth={1.5} />
                                    <div>
                                        <p className="text-sm font-medium text-[#31111B]">Check your inbox</p>
                                        <p className="text-xs text-[#31111B]/70 font-light">If you didn't receive the email, we can send you another one.</p>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-3">
                                <Button
                                    onClick={handleResend}
                                    disabled={isSending || isSent}
                                    className="w-full h-14 bg-[#31111B] text-[#D4AF37] hover:bg-[#4a1825] text-[10px] uppercase tracking-[0.2em] font-bold rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-[#31111B]/10 transition-all duration-300"
                                >
                                    {isSending ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        isSent ? 'Email Sent' : 'Resend Verification Email'
                                    )}
                                </Button>
                                
                                <Button
                                    variant="ghost"
                                    onClick={onClose}
                                    className="w-full py-3 text-[#31111B]/50 hover:text-[#31111B] hover:bg-[#31111B]/5 text-[10px] uppercase tracking-widest font-bold rounded-xl transition-all duration-300"
                                >
                                    Dismiss
                                </Button>
                            </div>
                        </div>

                        <div className="bg-white p-5 border-t border-[#31111B]/5 text-center">
                            <p className="text-xs text-[#31111B]/50 font-light">
                                Already verified? <button onClick={() => window.location.reload()} className="text-[#C5A059] font-bold uppercase text-[9px] tracking-widest hover:underline ml-1">Refresh Page</button>
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
