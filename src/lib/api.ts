
import { Product, Category, Gender } from './mockData';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export const getMediaUrl = (path: string | null | undefined) => {
  if (!path) return '/placeholder.png';
  if (path.startsWith('http')) return path;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
  const serverUrl = baseUrl.replace('/api/v1', '');
  return `${serverUrl}${path}`;
};

// API Response Wrapper
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    }
  }
}

// Common parameter interface
interface QueryParams {
  [key: string]: string | number | boolean | undefined | null;
}

// Helper to build query string
const buildQueryString = (params: QueryParams) => {
  const query = new URLSearchParams();
  Object.keys(params).forEach(key => {
    const val = params[key];
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, String(val));
    }
  });
  return query.toString();
};

export const api = {
  getMediaUrl,
  // Products
  getProducts: async (params: {
    page?: number;
    limit?: number;
    category?: string;
    subcategory?: string;
    occasion?: string;
    gender?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    minPrice?: number;
    maxPrice?: number;
    metalType?: string;
    stoneType?: string;
    inStock?: boolean;
    collection?: string;
  } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/products?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json() as Promise<ApiResponse<Product[]>>;
  },

  getProduct: async (idOrSlug: string) => {
    const res = await fetch(`${BASE_URL}/products/${idOrSlug}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch product');
    return res.json() as Promise<ApiResponse<Product>>;
  },
  
  getProductReviews: async (productId: number | string, params: { page?: number; limit?: number } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/products/${productId}/reviews?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch reviews');
    return res.json() as Promise<ApiResponse<{
      reviews: any[],
      average_rating: number,
      review_count: number,
      pagination: any
    }>>;
  },

  checkReviewEligibility: async (productId: number | string) => {
    const res = await fetch(`${BASE_URL}/products/${productId}/review-eligibility`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to check eligibility');
  },

  submitReview: async (productId: number | string, data: { rating: number, review_title?: string, review_description?: string, media?: { url: string, type: string }[] }) => {
    const res = await fetch(`${BASE_URL}/products/${productId}/reviews`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to submit review');
  },

  uploadReviewMedia: async (file: File) => {
    const formData = new FormData();
    formData.append('media', file);
    
    // We need special headers for FormData (no Content-Type set manually)
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/uploads/review-media`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(res, 'Failed to upload media');
  },

  // Categories
  getCategories: async (params: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/categories?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json() as Promise<ApiResponse<Category[]>>;
  },

  getParentCategories: async () => {
    const res = await fetch(`${BASE_URL}/categories/parents`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch parent categories');
    return res.json() as Promise<ApiResponse<Category[]>>;
  },

  getSubcategories: async (parentId: number) => {
    const res = await fetch(`${BASE_URL}/categories/parents/${parentId}/subcategories`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch subcategories');
    return res.json() as Promise<ApiResponse<Category[]>>;
  },

  getCategory: async (idOrSlug: string, params: { page?: number; limit?: number } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/categories/${idOrSlug}?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch category');
    return res.json() as Promise<ApiResponse<{ category: Category, products: Product[], pagination: any }>>;
  },

  // Genders
  getGenders: async () => {
    const res = await fetch(`${BASE_URL}/genders`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch genders');
    return res.json() as Promise<ApiResponse<(Gender & { slug: string })[]>>;
  },

  // Occasions
  getOccasions: async () => {
    const res = await fetch(`${BASE_URL}/occasions`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch occasions');
    return res.json() as Promise<ApiResponse<{ id: number, name: string, slug: string, image?: string, image_url?: string }[]>>;
  },
  
  // Collections
  getCollections: async (params: { page?: number; limit?: number; isActive?: boolean } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/collections?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch collections');
    return res.json() as Promise<ApiResponse<any[]>>;
  },

  getCollectionProducts: async (idOrSlug: string, params: { page?: number; limit?: number } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/collections/${idOrSlug}/products?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch collection products');
    return res.json() as Promise<ApiResponse<Product[]>>;
  },

  // Promos
  getPromos: async (activeOnly: boolean = true) => {
    const res = await fetch(`${BASE_URL}/promos?activeOnly=${activeOnly}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch promos');
    return res.json() as Promise<ApiResponse<{ id: number, title: string, subtitle: string, video_url: string, link_url: string, is_active: boolean, order_index: number }[]>>;
  },

  // Home Ad Cards (dynamic video cards on home page)
  getHomeAds: async (activeOnly: boolean = true) => {
    const res = await fetch(`${BASE_URL}/home-ads?activeOnly=${activeOnly}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch home ads');
    return res.json() as Promise<ApiResponse<{
      id: number,
      title: string,
      subtitle: string,
      video_url: string,
      link_url: string,
      link_text: string,
      category_id: number | null,
      gender_id: number | null,
      occasion_id: number | null,
      category_slug?: string,
      gender_slug?: string,
      occasion_slug?: string,
      is_active: boolean,
      order_index: number
    }[]>>;
  },

  // Stories
  getStories: async (activeOnly: boolean = true) => {
    const res = await fetch(`${BASE_URL}/stories?activeOnly=${activeOnly}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch stories');
    return res.json() as Promise<ApiResponse<{ id: number, title: string, subtitle: string, video_url: string, link_url: string, is_active: boolean, order_index: number }[]>>;
  },

  // Home Video
  getHomeVideo: async () => {
    const res = await fetch(`${BASE_URL}/home-videos/active`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch home video');
    return res.json() as Promise<ApiResponse<{ id: number, top_text: string, title: string, subtitle: string, bottom_text: string, video_url: string, is_active: boolean }>>;
  },

  // Banners
  getBanners: async (activeOnly: boolean = true, type?: string) => {
    const params: any = { activeOnly };
    if (type) params.type = type;
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/banners?${queryString}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch banners');
    return res.json() as Promise<ApiResponse<any[]>>;
  },

  // Testimonials
  getTestimonials: async (activeOnly: boolean = true) => {
    const res = await fetch(`${BASE_URL}/testimonials?activeOnly=${activeOnly}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch testimonials');
    return res.json() as Promise<ApiResponse<{ id: number, name: string, content: string, image_url: string, rating: number, rotation: number, is_active: boolean, order_index: number }[]>>;
  },

  // Marquee
  getMarquee: async () => {
    const res = await fetch(`${BASE_URL}/marquee`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch marquee');
    return res.json() as Promise<ApiResponse<{
      messages: { id: number, text: string, display_order: number, is_active: boolean }[],
      settings: { speed: number, bg_color: string, text_color: string, is_active: boolean }
    }>>;
  },

  // Admin Reviews
  adminGetAllReviews: async (params: { page?: number; limit?: number; status?: string; productId?: number } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/admin/products/reviews?${queryString}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin reviews');
  },

  adminUpdateReview: async (reviewId: number | string, data: { status?: string; rating?: number; review_description?: string }) => {
    const res = await fetch(`${BASE_URL}/admin/products/reviews/${reviewId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update review');
  },

  adminDeleteReview: async (reviewId: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/products/reviews/${reviewId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete review');
  },

  // Admin Testimonials
  adminGetTestimonials: async () => {
    const res = await fetch(`${BASE_URL}/admin/testimonials`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin testimonials');
  },

  adminCreateTestimonial: async (data: any) => {
    const res = await fetch(`${BASE_URL}/admin/testimonials`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create testimonial');
  },

  adminUpdateTestimonial: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/admin/testimonials/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update testimonial');
  },

  adminDeleteTestimonial: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/testimonials/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete testimonial');
  },

  // Admin Promos
  adminGetPromos: async (activeOnly: boolean = false) => {
    const res = await fetch(`${BASE_URL}/admin/promos?activeOnly=${activeOnly}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin promos');
  },

  adminCreatePromo: async (data: any) => {
    const res = await fetch(`${BASE_URL}/admin/promos`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create promo');
  },

  adminUpdatePromo: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/admin/promos/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update promo');
  },

  adminDeletePromo: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/promos/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete promo');
  },

  // Admin Banners (Hero & Promo Carousel)
  adminGetBanners: async (activeOnly: boolean = false, type?: string) => {
    const params: any = { activeOnly };
    if (type) params.type = type;
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/admin/banners?${queryString}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin banners');
  },

  adminCreateBanner: async (data: any) => {
    const res = await fetch(`${BASE_URL}/admin/banners`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create banner');
  },

  adminUpdateBanner: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/admin/banners/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update banner');
  },

  adminDeleteBanner: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/banners/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete banner');
  },

  // Admin Home Ad Cards
  adminGetHomeAds: async (activeOnly: boolean = false) => {
    const res = await fetch(`${BASE_URL}/admin/home-ads?activeOnly=${activeOnly}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin home ads');
  },

  adminCreateHomeAd: async (data: any) => {
    const res = await fetch(`${BASE_URL}/admin/home-ads`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create home ad');
  },

  adminUpdateHomeAd: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/admin/home-ads/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update home ad');
  },

  adminDeleteHomeAd: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/home-ads/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete home ad');
  },
  
  uploadMedia: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/uploads`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(res, 'Failed to upload media');
  },

  uploadPromoVideo: async (file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/uploads/promo-video`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(res, 'Failed to upload video');
  },

  uploadHomeAdVideo: async (file: File) => {
    const formData = new FormData();
    formData.append('video', file);
    
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${BASE_URL}/admin/uploads/home-ad-video`, {
      method: 'POST',
      headers,
      body: formData,
    });
    return handleResponse(res, 'Failed to upload video');
  }
};

export const authApi = {
  requestOtp: async (email: string) => {
    const res = await fetch(`${BASE_URL}/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse(res, 'Failed to request OTP');
  },

  verifyOtp: async (email: string, otp: string) => {
    const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse(res, 'Failed to verify OTP');
  },

  completeRegistration: async (tempToken: string, userData: { title?: string, fullName: string, email: string }) => {
    const res = await fetch(`${BASE_URL}/auth/complete-registration`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...userData, tempToken }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to complete registration');
    return data;
  },
  
  resendVerification: async () => {
    const res = await fetch(`${BASE_URL}/auth/resend-verification`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to resend verification email');
  }
};

// --- AUTHENTICATED REQUEST HELPER ---
// Add token if available
const getAuthHeaders = (): HeadersInit => {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
};

const handleResponse = async (res: Response, defaultError: string) => {
  const data = await res.json().catch(() => ({}));

  // Check for unauthorized or expired token
  const isUnauthorized = res.status === 401;
  const isExpired = data?.message?.toLowerCase().includes('token expired') || 
                    data?.message?.toLowerCase().includes('expired token') ||
                    data?.message?.toLowerCase().includes('jwt expired');

  if ((isUnauthorized || isExpired) && typeof window !== 'undefined') {
    // Only dispatch once every 5 seconds to avoid multiple toasts
    const now = Date.now();
    const lastDispatch = (window as any)._last_auth_dispatch || 0;
    
    if (now - lastDispatch > 5000) {
      (window as any)._last_auth_dispatch = now;
      window.dispatchEvent(new Event('auth_unauthorized'));
    }

    // Return a failed response instead of throwing to avoid dev error overlays
    // and multiple console errors. The AuthContext handles the UI/Logout.
    return { 
      success: false, 
      message: data.message || 'Session expired', 
      isAuthError: true,
      data: null 
    } as any;
  }

  if (!res.ok) {
    throw new Error(data.message || defaultError);
  }
  return data;
};

// --- CART API ---
export const cartApi = {
  getCart: async () => {
    const res = await fetch(`${BASE_URL}/cart`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch cart');
  },

  addToCart: async (productId: number, quantity: number = 1, sizeId?: number) => {
    const res = await fetch(`${BASE_URL}/cart/items`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ product_id: productId, quantity, size_id: sizeId }),
    });
    return handleResponse(res, 'Failed to add to cart');
  },

  updateCartItem: async (itemId: number, quantity: number) => {
    const res = await fetch(`${BASE_URL}/cart/items/${itemId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ quantity }),
    });
    return handleResponse(res, 'Failed to update cart item');
  },

  removeCartItem: async (itemId: number) => {
    const res = await fetch(`${BASE_URL}/cart/items/${itemId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to remove cart item');
  },

  clearCart: async () => {
    const res = await fetch(`${BASE_URL}/cart`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to clear cart');
  },
};

// --- FAVORITES (WISHLIST) API ---
export const favoritesApi = {
  getFavorites: async () => {
    const res = await fetch(`${BASE_URL}/favorites`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch favorites');
  },

  checkFavorite: async (productId: number) => {
    const res = await fetch(`${BASE_URL}/favorites/check?product_id=${productId}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to check favorite');
  },

  addToFavorites: async (productId: number) => {
    const res = await fetch(`${BASE_URL}/favorites`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ product_id: productId }),
    });
    return handleResponse(res, 'Failed to add to favorites');
  },

  removeFromFavorites: async (productId: number) => {
    const res = await fetch(`${BASE_URL}/favorites/${productId}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to remove from favorites');
  },
};

// --- USERS API ---
export const usersApi = {
  getMe: async () => {
    const res = await fetch(`${BASE_URL}/users/me`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch user profile');
  },

  updateMe: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update user profile');
  },

  getAddresses: async () => {
    const res = await fetch(`${BASE_URL}/users/me/addresses`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch addresses');
  },

  createAddress: async (data: any) => {
    const res = await fetch(`${BASE_URL}/users/me/addresses`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create address');
  },

  updateAddress: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/users/me/addresses/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update address');
  },

  deleteAddress: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/users/me/addresses/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete address');
  },

  setDefaultAddress: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/users/me/addresses/${id}/default`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to set default address');
  },

  adminGetUsers: async (params: any = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/users?${queryString}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch users');
  },

  adminGetUserCoupons: async (userId: number | string) => {
    const res = await fetch(`${BASE_URL}/users/${userId}/coupons`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch user coupons');
  },

  adminResetUserCoupon: async (userId: number | string, couponId: number | string) => {
    const res = await fetch(`${BASE_URL}/users/${userId}/coupons/${couponId}/reset`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to reset user coupon');
  },
};

// --- ORDERS API ---
export const ordersApi = {
  placeOrder: async (data: any, idempotencyKey?: string) => {
    const headers: any = { 'Content-Type': 'application/json', ...getAuthHeaders() };
    if (idempotencyKey) {
      headers['X-Idempotency-Key'] = idempotencyKey;
    }
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to place order');
  },

  verifyPayment: async (data: { order_id: string | number, razorpay_order_id: string, razorpay_payment_id: string, razorpay_signature: string }) => {
    const res = await fetch(`${BASE_URL}/orders/verify-payment`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to verify payment');
  },

  reportPaymentFailed: async (orderId: string | number, reason: string = "User cancelled or payment failed") => {
    const res = await fetch(`${BASE_URL}/orders/${orderId}/payment-failed`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse(res, 'Failed to report payment failure');
  },

  getMyOrders: async () => {
    const res = await fetch(`${BASE_URL}/orders`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch orders');
  },

  getOrderById: async (orderId: string | number) => {
    const res = await fetch(`${BASE_URL}/orders/${orderId}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch order details');
  },
};

// --- OFFERS & COUPONS API ---
export const offersApi = {
  // Public/User Offers
  getAvailableOffers: async (params: { category_id?: number, gender_id?: number, collection_id?: number } = {}) => {
    const queryString = buildQueryString(params);
    const res = await fetch(`${BASE_URL}/offers?${queryString}`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch available offers');
  },

  validateCoupon: async (code: string, cartTotal: number) => {
    const res = await fetch(`${BASE_URL}/offers/validate`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ code, cartTotal }),
    });
    return handleResponse(res, 'Invalid coupon code');
  },

  // Admin Offers
  adminGetOffers: async () => {
    const res = await fetch(`${BASE_URL}/admin/offers`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch admin offers');
  },

  adminCreateOffer: async (data: any) => {
    const res = await fetch(`${BASE_URL}/admin/offers`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to create offer');
  },

  adminUpdateOffer: async (id: number | string, data: any) => {
    const res = await fetch(`${BASE_URL}/admin/offers/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res, 'Failed to update offer');
  },

  adminDeleteOffer: async (id: number | string) => {
    const res = await fetch(`${BASE_URL}/admin/offers/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
    return handleResponse(res, 'Failed to delete offer');
  },

  getOfferStats: async () => {
    const res = await fetch(`${BASE_URL}/admin/offers/stats`, {
      headers: getAuthHeaders(),
      cache: 'no-store'
    });
    return handleResponse(res, 'Failed to fetch offer statistics');
  },
};

