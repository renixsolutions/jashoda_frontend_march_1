"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, CheckCircle2, AlertCircle, Edit2, Shield, Loader2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi } from "@/lib/api";
import toast from "react-hot-toast";

interface UserProfile {
    id: number;
    name: string;
    email: string;
    phone?: string;
    first_name?: string;
    last_name?: string;
    email_verified: boolean;
    created_at?: string;
}

export default function ProfilePage() {
    const { isAuthenticated, user: authUser, updateUser } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isClient, setIsClient] = useState(false);

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ name: '', phone: '', email: '' });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!isAuthenticated) return;
            try {
                setIsLoading(true);
                const response = await usersApi.getMe();
                if (response.success && response.data) {
                    const data = response.data as UserProfile;
                    setProfile(data);
                    setEditData({ name: data.name || data.first_name || '', phone: data.phone || '', email: data.email || '' });
                }
            } catch (error: any) {
                if (authUser) {
                    const data = authUser as unknown as UserProfile;
                    setProfile(data);
                    setEditData({ name: data.name || data.first_name || '', phone: data.phone || '', email: data.email || '' });
                } else {
                    toast.error(error.message || "Failed to fetch profile");
                }
            } finally {
                setIsLoading(false);
            }
        };

        if (isClient && isAuthenticated) {
            fetchProfile();
        } else if (isClient && !isAuthenticated) {
            setIsLoading(false);
        }
    }, [isClient, isAuthenticated, authUser]);

    const handleSave = async () => {
        if (!profile) return;
        try {
            setIsSaving(true);
            const payload: any = {
                name: editData.name,
                phone: editData.phone
            };
            if (!profile.email_verified && editData.email) {
                payload.email = editData.email;
            }

            const response = await usersApi.updateMe(profile.id, payload);
            
            if (response.success && response.data) {
                const updatedProfile = response.data as UserProfile;
                setProfile(updatedProfile);
                // Also update Auth Context so the Navbar updates
                updateUser({ name: updatedProfile.name, phone: updatedProfile.phone, email: updatedProfile.email });
                toast.success("Profile updated successfully!");
                setIsEditing(false);
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isClient) return null;

    if (!isAuthenticated) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                    <User className="w-10 h-10 text-gray-400" />
                </div>
                <h1 className="text-3xl font-serif text-[#1E2856] mb-4">View Your Profile</h1>
                <p className="text-gray-500 mb-8 text-center max-w-md">
                    Please log in to view and manage your profile details.
                </p>
                <Button
                    onClick={() => {
                        if (typeof window !== 'undefined' && (window as any).openAuthModal) {
                            (window as any).openAuthModal();
                        }
                    }}
                    className="bg-[#1E2856] text-white px-8 py-3 rounded-full hover:bg-[#151b3b]"
                >
                    Log In / Sign Up
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-8 md:pt-12 pb-24 bg-[#FAFAFA] px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-gray-200">
                    <div>
                        <h1 className="text-3xl font-serif text-[#1E2856] mb-2">My Profile</h1>
                        <p className="text-gray-500">Manage your personal information and preferences</p>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-[#1E2856] animate-spin mb-4" />
                        <p className="text-gray-500">Loading your profile...</p>
                    </div>
                ) : profile ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        {/* Left Column: Avatar Card */}
                        <div className="md:col-span-1">
                            <div className="bg-white border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
                                <div className="w-24 h-24 bg-[#1E2856]/5 text-[#1E2856] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#1E2856]/10">
                                    <User className="w-10 h-10" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900 mb-1">{profile.name || profile.first_name || 'Customer'}</h2>
                                <p className="text-sm text-gray-500 mb-4">{profile.email}</p>
                                
                                <div className="flex items-center justify-center gap-2 mb-6">
                                    {profile.email_verified ? (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            Verified Account
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            Unverified Account
                                        </span>
                                    )}
                                </div>
                                
                                {!isEditing ? (
                                    <Button 
                                        onClick={() => setIsEditing(true)}
                                        className="w-full bg-[#1E2856] text-white py-2 rounded-xl text-sm font-medium hover:bg-[#151b3b] transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                        Edit Profile
                                    </Button>
                                ) : (
                                    <Button 
                                        onClick={() => setIsEditing(false)}
                                        className="w-full bg-white text-gray-700 border border-gray-200 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <X className="w-4 h-4" />
                                        Cancel Edit
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Details */}
                        <div className="md:col-span-2 space-y-6">
                            {/* Personal Info */}
                            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                                        <User className="w-5 h-5 text-gray-400" />
                                        Personal Information
                                    </h3>
                                    {isEditing && (
                                        <Button 
                                            onClick={handleSave}
                                            disabled={isSaving}
                                            className="bg-luxury-pink text-white px-4 py-1.5 h-auto rounded-lg text-sm font-medium hover:bg-[#5a1c32] flex items-center gap-2"
                                        >
                                            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                            {isSaving ? 'Saving...' : 'Save Changes'}
                                        </Button>
                                    )}
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Full Name</label>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                value={editData.name || ''}
                                                onChange={(e) => setEditData({...editData, name: e.target.value})}
                                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1E2856] transition-shadow"
                                            />
                                        ) : (
                                            <p className="text-gray-900 mt-1 font-medium">{profile.name || `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Not Provided'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Email Address</label>
                                        {isEditing && !profile.email_verified ? (
                                            <input 
                                                type="email" 
                                                value={editData.email || ''}
                                                onChange={(e) => setEditData({...editData, email: e.target.value})}
                                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1E2856] transition-shadow"
                                            />
                                        ) : (
                                            <div className="flex items-center gap-2 mt-1">
                                                <p className="text-gray-900 font-medium">{profile.email}</p>
                                                {profile.email_verified && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                                            </div>
                                        )}
                                        {isEditing && profile.email_verified && <p className="text-[10px] text-gray-400 mt-1">Email cannot be changed once verified.</p>}
                                        {isEditing && !profile.email_verified && <p className="text-[10px] text-gray-400 mt-1">You can change your email because it's unverified.</p>}
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Phone Number</label>
                                        {isEditing ? (
                                            <input 
                                                type="text" 
                                                value={editData.phone || ''}
                                                onChange={(e) => setEditData({...editData, phone: e.target.value})}
                                                className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#1E2856] transition-shadow"
                                            />
                                        ) : (
                                            <p className="text-gray-900 mt-1 font-medium">{profile.phone || 'Not Provided'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Member Since</label>
                                        <p className="text-gray-900 mt-1 font-medium">
                                            {profile.created_at ? new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recently'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Security Box */}
                            <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-4">
                                    <Shield className="w-5 h-5 text-gray-400" />
                                    Security & Privacy
                                </h3>
                                <p className="text-sm text-gray-500 mb-4">Your account is secured with standard authentication. Ensure you keep your email and password safe.</p>
                                <Button className="py-2 px-4 text-sm font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl transition-colors">
                                    Change Password
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="text-center py-20 text-gray-500">
                        Failed to load profile.
                    </div>
                )}
            </div>
        </div>
    );
}
