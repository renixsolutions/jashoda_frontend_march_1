"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { authApi } from '@/lib/api';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOtpSent: (email: string) => void;
}

export default function WelcomeModal({ isOpen, onClose, onOtpSent }: WelcomeModalProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.requestOtp(email);
      onOtpSent(email);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex"
        >
          {/* Left Section - Promotional */}
          <div className="hidden md:flex w-1/2 bg-[#fdfaf7] relative overflow-hidden border-r border-gray-100">
            {/* Elegant Background Elements */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-[#f9f0e8] to-transparent opacity-50"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#702540] rounded-full blur-[100px] opacity-5"></div>
            
            <div className="relative z-10 p-10 flex flex-col items-center justify-center text-center h-full w-full">
              <div className="mb-10 flex justify-center transform hover:scale-105 transition-transform duration-500">
                <img
                  src="/jashoda-logo.png"
                  alt="Jashoda Jewellers"
                  className="w-48 sm:w-56 h-auto object-contain"
                />
              </div>
              
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-px bg-[#702540]/20"></div>
                <div className="space-y-1">
                  <p className="text-sm uppercase tracking-[0.2em] text-gray-500 font-medium">Welcome To</p>
                  <p className="text-2xl font-serif text-[#1E2856] tracking-wide">Jashoda Jewellers</p>
                </div>
                <div className="w-12 h-px bg-[#702540]/20"></div>
              </div>
              
              <div className="mt-12 bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full max-w-xs">
                <p className="text-sm text-gray-600 mb-2">Sign in to unlock</p>
                <p className="text-xl font-serif text-[#702540] font-semibold">Exclusive Member Perks</p>
              </div>
            </div>
          </div>

          {/* Right Section - Form */}
          <div className="w-full md:w-1/2 p-6 sm:p-8 md:p-10 flex flex-col relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex-1 flex flex-col justify-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Welcome to Jashoda!</h2>
              <p className="text-sm sm:text-base text-gray-600 mb-8">Login/Signup to get exclusive Jashoda privileges</p>

              <form onSubmit={handleRequestOtp} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="flex-1 min-w-0 h-[50px] px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#702540] focus:border-transparent bg-white text-gray-900 placeholder:text-gray-400 text-sm"
                    />
                  </div>
                  {error && (
                    <p className="mt-2 text-sm text-red-600">{error}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="w-full bg-[#702540] text-white py-3 px-6 rounded-lg font-medium hover:bg-[#8a3052] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  {isLoading ? 'Sending...' : 'Request OTP'}
                </button>

                <p className="text-[11px] sm:text-xs text-gray-500 text-center leading-relaxed">
                  By continuing, I agree to{' '}
                  <Link href="/terms-and-conditions" onClick={onClose} className="text-[#702540] underline font-medium">Terms & Conditions</Link>
                  {' '}&{' '}
                  <Link href="/privacy-policy" onClick={onClose} className="text-[#702540] underline font-medium">Privacy Policy</Link>
                </p>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
