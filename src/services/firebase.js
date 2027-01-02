import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCustomToken
} from 'firebase/auth';

// Firebase Config initialized with live project credentials & env var fallback
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

// ── Firebase Auth Helpers ──
export const signUpUser = async (email, password, displayName, phone = '', company = '') => {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const userCredential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
  const user = userCredential.user;

  if (displayName) {
    await updateProfile(user, { displayName });
  }

  // Save user profile document in Firestore consistently
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    email: user.email.toLowerCase(),
    name: displayName || user.email.split('@')[0],
    displayName: displayName || user.email.split('@')[0],
    phone,
    company,
    role: 'customer',
    provider: 'password',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    cart: [],
    wishlist: []
  });

  return user;
};

export const signInUser = async (email, password) => {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const userCredential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
  return userCredential.user;
};

export const signInWithGoogleProvider = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  // Sync profile document in Firestore
  const userRef = doc(db, 'users', user.uid);
  const docSnap = await getDoc(userRef);
  if (!docSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: (user.email || '').toLowerCase(),
      name: user.displayName || user.email?.split('@')[0] || 'Google User',
      displayName: user.displayName || user.email?.split('@')[0] || 'Google User',
      photoURL: user.photoURL || '',
      provider: 'google',
      role: 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      cart: [],
      wishlist: []
    });
  } else {
    // Safely update profile without overwriting roles
    await updateDoc(userRef, {
      updatedAt: new Date().toISOString(),
      name: user.displayName || docSnap.data().name,
      displayName: user.displayName || docSnap.data().displayName,
      photoURL: user.photoURL || docSnap.data().photoURL
    });
  }
  return user;
};

export const sendOtpToEmail = async (email) => {
  const response = await fetch('/api/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to send OTP code.');
  }
  return data;
};

export const verifyOtpCode = async (email, otp) => {
  const response = await fetch('/api/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp })
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Invalid or expired OTP.');
  }
  return data;
};

export const syncUserGuestOrdersApi = async (uid, email) => {
  if (!uid || !email) return { syncedCount: 0 };
  try {
    const response = await fetch('/api/sync-guest-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, email })
    });
    return await response.json();
  } catch (err) {
    console.warn("Error syncing guest orders:", err.message);
    return { syncedCount: 0 };
  }
};

export const createOrderOnServerApi = async (orderPayload) => {
  const response = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to process order on server.');
  }
  return data.order;
};

export const signOutUser = async () => {
  await signOut(auth);
};

export const subscribeToAuth = (onUserChanged) => {
  return onAuthStateChanged(auth, onUserChanged);
};

// ── Cart & Wishlist Firestore Sync ──
export const syncUserCartToFirestore = async (userId, cartItems) => {
  if (!userId) return;
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, { cart: cartItems }, { merge: true });
  } catch (err) {
    console.warn("Cart Firestore sync warning:", err.message);
  }
};

export const getUserCartFromFirestore = async (userId) => {
  if (!userId) return [];
  try {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data().cart || [];
    }
  } catch (err) {
    console.warn("Error fetching user cart:", err.message);
  }
  return [];
};

export const syncUserWishlistToFirestore = async (userId, wishlistItems) => {
  if (!userId) return;
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, { wishlist: wishlistItems }, { merge: true });
  } catch (err) {
    console.warn("Wishlist Firestore sync warning:", err.message);
  }
};

export const getUserWishlistFromFirestore = async (userId) => {
  if (!userId) return [];
  try {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      return docSnap.data().wishlist || [];
    }
  } catch (err) {
    console.warn("Error fetching user wishlist:", err.message);
  }
  return [];
};

// ── User Profile & Address Book Firestore Helpers ──
export const subscribeToUserProfile = (userId, onUpdate) => {
  if (!userId) return () => { };
  try {
    const userRef = doc(db, 'users', userId);
    return onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        onUpdate(docSnap.data());
      }
    }, (err) => {
      console.warn("User profile listener note:", err.message);
    });
  } catch (err) {
    return () => { };
  }
};

export const saveUserProfileToFirestore = async (userId, profileData) => {
  if (!userId) return false;
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      ...profileData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Error saving user profile to Firestore:", err.message);
    return false;
  }
};

export const subscribeToUserOrders = (userId, userEmail, onUpdate) => {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const allOrders = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      const userOrders = allOrders.filter(o => {
        // Never show incomplete draft checkouts in customer account
        if (o.isPendingCheckout || o.status === 'Payment Pending' || o.status === 'Draft' || o.status === 'Checkout Pending') {
          return false;
        }
        return (
          (userId && o.userId === userId) ||
          (userEmail && o.customer?.email?.toLowerCase() === userEmail.toLowerCase())
        );
      });
      onUpdate(userOrders);
    }, (err) => {
      console.warn("User orders subscription note:", err.message);
      onUpdate([]);
    });
  } catch (err) {
    onUpdate([]);
    return () => { };
  }
};

export const subscribeToOrderById = (orderId, onUpdate) => {
  if (!orderId) return () => { };
  try {
    const q = query(collection(db, 'orders'));
    return onSnapshot(q, (snapshot) => {
      const allOrders = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      const cleanTarget = orderId.toLowerCase().trim();
      const matched = allOrders.find(o =>
        (o.orderId && o.orderId.toLowerCase() === cleanTarget) ||
        (o.id && o.id.toLowerCase() === cleanTarget)
      );
      onUpdate(matched || null);
    }, (err) => {
      console.warn("Order by ID subscription note:", err.message);
      onUpdate(null);
    });
  } catch (err) {
    onUpdate(null);
    return () => { };
  }
};



// ── Real-time Firestore Subscriptions for Admin & Storefront ──
export const subscribeToOrders = (onUpdate, onError) => {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(orders);
    }, (err) => {
      console.warn("Firestore subscription note:", err.message);
      if (onError) onError(err);
    });
  } catch (err) {
    console.warn("Firebase listener fallback active.");
    return () => { };
  }
};

export const subscribeToProducts = (onUpdate) => {
  try {
    const q = query(collection(db, 'products'));
    return onSnapshot(q, (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(prods);
    }, (err) => {
      console.warn("Firestore products subscription note:", err.message);
    });
  } catch (err) {
    return () => { };
  }
};

export const subscribeToDesignRequests = (onUpdate) => {
  try {
    const q = query(collection(db, 'design_requests'));
    return onSnapshot(q, (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(reqs);
    }, (err) => {
      console.warn("Firestore design requests subscription note:", err.message);
    });
  } catch (err) {
    return () => { };
  }
};

// ── Firestore Write Operations ──
export const addOrderToFirestore = async (orderData) => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      createdAt: new Date().toISOString(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    console.warn("Error adding order to Firestore:", err.message);
    return null;
  }
};

export const addProductToFirestore = async (productData) => {
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...productData,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (err) {
    console.warn("Error adding product to Firestore:", err.message);
    return null;
  }
};

export const addDesignRequestToFirestore = async (designData) => {
  try {
    const docRef = await addDoc(collection(db, 'design_requests'), {
      ...designData,
      createdAt: new Date().toISOString()
    });
    return docRef.id;
  } catch (err) {
    console.warn("Error adding design request to Firestore:", err.message);
    return null;
  }
};

export const updateProductInFirestore = async (productId, productData) => {
  try {
    const prodRef = doc(db, 'products', productId);
    await setDoc(prodRef, {
      ...productData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Updating product in Firestore note:", err.message);
    return false;
  }
};

export const deleteProductFromFirestore = async (productId) => {
  try {
    const prodRef = doc(db, 'products', productId);
    await deleteDoc(prodRef);
    return true;
  } catch (err) {
    console.warn("Deleting product from Firestore note:", err.message);
    return false;
  }
};

// ── Social Media & Digital Services Firestore Operations ──
// Stored in site_settings/social_media_services so live Firestore rules allow instant read/write,
// backed by localStorage cache + window event sync (never wiped on transient snapshot states).
const SOCIAL_SERVICES_LOCAL_KEY = 'visualblink_social_media_services';

const normalizeSocialServiceDoc = (serviceData, idOverride) => {
  const cleanPrice = Math.max(0, Number(serviceData?.price) || 0);
  const discountType = serviceData?.discountType === 'flat' ? 'flat' : 'percent';
  const rawDiscount = Math.max(0, Number(serviceData?.discount) || 0);
  const discountAmount = discountType === 'flat'
    ? Math.min(cleanPrice, rawDiscount)
    : Math.round((cleanPrice * Math.min(100, rawDiscount)) / 100);
  const finalPrice = Math.max(0, Math.round((cleanPrice - discountAmount) * 100) / 100);
  const title = (serviceData?.title || serviceData?.name || 'Social Media Service').trim();

  return {
    ...serviceData,
    id: String(idOverride || serviceData?.id || `sm_${Date.now()}`),
    title,
    name: title,
    price: cleanPrice,
    discount: rawDiscount,
    discountType,
    finalPrice,
    slug: serviceData?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    active: serviceData?.active !== false,
    updatedAt: new Date().toISOString()
  };
};

const readLocalSocialServices = () => {
  try {
    const stored = localStorage.getItem(SOCIAL_SERVICES_LOCAL_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.map((item) => normalizeSocialServiceDoc(item)) : [];
  } catch (e) {
    return [];
  }
};

export const subscribeToSocialMediaServices = (onUpdate) => {
  onUpdate(readLocalSocialServices());

  const handleLocalEvent = () => {
    onUpdate(readLocalSocialServices());
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('social_media_services_updated', handleLocalEvent);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'social_media_services');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && Array.isArray(docSnap.data()?.items)) {
        const services = docSnap.data().items.map((item) => normalizeSocialServiceDoc(item));
        try {
          localStorage.setItem(SOCIAL_SERVICES_LOCAL_KEY, JSON.stringify(services));
        } catch (e) { }
        onUpdate(services);
      } else {
        onUpdate(readLocalSocialServices());
      }
    }, (err) => {
      console.warn("Firestore social media services listener note:", err.message);
      onUpdate(readLocalSocialServices());
    });
  } catch (err) {
    onUpdate(readLocalSocialServices());
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('social_media_services_updated', handleLocalEvent);
    }
  };
};

export const saveSocialMediaServiceToFirestore = async (serviceData) => {
  const isNew = !serviceData?.id;
  const docId = String(serviceData?.id || `sm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const cleanItem = normalizeSocialServiceDoc(
    {
      ...serviceData,
      createdAt: serviceData?.createdAt || new Date().toISOString()
    },
    docId
  );

  // Merge with latest server/local list so nothing is overwritten
  const docRef = doc(db, 'site_settings', 'social_media_services');
  let baseList = readLocalSocialServices();
  try {
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      baseList = snap.data().items.map((item) => normalizeSocialServiceDoc(item));
    }
  } catch (e) { }

  const nextList = isNew
    ? [cleanItem, ...baseList.filter((item) => String(item.id) !== docId)]
    : (() => {
      const idx = baseList.findIndex((item) => String(item.id) === docId);
      if (idx >= 0) {
        const copy = [...baseList];
        copy[idx] = { ...copy[idx], ...cleanItem };
        return copy;
      }
      return [cleanItem, ...baseList];
    })();

  try {
    localStorage.setItem(SOCIAL_SERVICES_LOCAL_KEY, JSON.stringify(nextList));
    window.dispatchEvent(new Event('social_media_services_updated'));
  } catch (e) { }

  try {
    await setDoc(docRef, {
      items: nextList,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("Saving social media service Firestore note:", err.message);
  }

  return docId;
};

export const deleteSocialMediaServiceFromFirestore = async (serviceId) => {
  const targetId = String(serviceId);
  const docRef = doc(db, 'site_settings', 'social_media_services');
  let baseList = readLocalSocialServices();
  try {
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      baseList = snap.data().items.map((item) => normalizeSocialServiceDoc(item));
    }
  } catch (e) { }

  const nextList = baseList.filter((item) => String(item.id) !== targetId);

  try {
    localStorage.setItem(SOCIAL_SERVICES_LOCAL_KEY, JSON.stringify(nextList));
    window.dispatchEvent(new Event('social_media_services_updated'));
  } catch (e) { }

  try {
    await setDoc(docRef, {
      items: nextList,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Deleting social media service Firestore note:", err.message);
    return false;
  }
};

// ── Social Media & Digital Services Categories & Subcategories ──
const SOCIAL_CATEGORIES_LOCAL_KEY = 'visualblink_social_media_categories';

const makeSocialSubObj = (catId, name, idx) => ({
  id: `${catId}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || idx}`,
  name,
  search: name,
  tag: 'Digital Service'
});

const RAW_SOCIAL_CATEGORIES = [
  {
    id: 'sm-cat-design',
    title: 'Social Media Design',
    subcategories: ['Instagram Post', 'Facebook Post', 'Instagram Story', 'Carousel Design', 'Festival Creative', 'Offer & Sale Poster', 'Social Media Banner']
  },
  {
    id: 'sm-cat-marketing',
    title: 'Social Media Marketing',
    subcategories: ['Monthly Social Management', 'Meta Ads Management', 'WhatsApp Marketing', 'Google Business Profile', 'Lead Generation Campaign']
  },
  {
    id: 'sm-cat-video',
    title: 'Video & Reel Studio',
    subcategories: ['Reel Editing', 'Promo & Ad Videos', 'Animated / Motion Post', 'AI Product Shoots']
  },
  {
    id: 'sm-cat-web',
    title: 'Website & Business Setup',
    subcategories: ['Website Development', 'E-Commerce Store Setup', 'Landing Pages', 'Business Growth Kit']
  }
];

export const DEFAULT_SOCIAL_CATEGORIES = RAW_SOCIAL_CATEGORIES.map((cat) => ({
  id: cat.id,
  title: cat.title,
  items: cat.subcategories.map((name, idx) => makeSocialSubObj(cat.id, name, idx))
}));

const normalizeSocialCategories = (cats) => {
  if (!Array.isArray(cats) || cats.length === 0) return DEFAULT_SOCIAL_CATEGORIES;
  return cats.map((cat, idx) => {
    const title = (cat?.title || cat?.name || `Social Category ${idx + 1}`).trim();
    const id = cat?.id || `sm_cat_${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || idx}`;
    const rawItems = Array.isArray(cat?.items)
      ? cat.items
      : (Array.isArray(cat?.subcategories) ? cat.subcategories : []);
    const items = rawItems.map((sub, sIdx) => {
      const subName = typeof sub === 'string' ? sub : (sub?.name || sub?.title || '');
      const subId = (typeof sub === 'object' && sub?.id)
        ? sub.id
        : `${id}_${subName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || sIdx}`;
      return {
        id: subId,
        name: subName,
        search: (typeof sub === 'object' && sub?.search) || subName,
        tag: (typeof sub === 'object' && sub?.tag) || 'Digital Service'
      };
    }).filter((s) => s.name);

    return {
      ...cat,
      id,
      title,
      items
    };
  });
};

export const subscribeToSocialMediaCategories = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(SOCIAL_CATEGORIES_LOCAL_KEY);
      return stored ? normalizeSocialCategories(JSON.parse(stored)) : DEFAULT_SOCIAL_CATEGORIES;
    } catch {
      return DEFAULT_SOCIAL_CATEGORIES;
    }
  };

  onUpdate(getLocal());

  const handleLocalEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('social_media_categories_updated', handleLocalEvt);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'social_media_categories');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && Array.isArray(docSnap.data()?.categories)) {
        const list = normalizeSocialCategories(docSnap.data().categories);
        try {
          localStorage.setItem(SOCIAL_CATEGORIES_LOCAL_KEY, JSON.stringify(list));
        } catch { }
        onUpdate(list);
      } else {
        onUpdate(getLocal());
      }
    }, (err) => {
      console.warn('Social media categories listener note:', err.message);
      onUpdate(getLocal());
    });
  } catch {
    onUpdate(getLocal());
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('social_media_categories_updated', handleLocalEvt);
    }
  };
};

export const saveSocialMediaCategoriesToFirestore = async (categoriesData) => {
  const normalized = normalizeSocialCategories(categoriesData);
  try {
    localStorage.setItem(SOCIAL_CATEGORIES_LOCAL_KEY, JSON.stringify(normalized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('social_media_categories_updated'));
    }
  } catch { }

  try {
    const docRef = doc(db, 'site_settings', 'social_media_categories');
    await setDoc(docRef, {
      categories: normalized,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Saving social media categories Firestore note:', err.message);
    return false;
  }
};

// ── Social Media Dropdown Options (Service Types & Platforms) ──
const SOCIAL_OPTIONS_LOCAL_KEY = 'visualblink_social_service_options';

export const DEFAULT_SOCIAL_SERVICE_OPTIONS = {
  serviceTypes: [
    'Post Design',
    'Story Design',
    'Banner / Cover',
    'Carousel',
    'Animated / Motion',
    'Profile Branding',
    'Reel / Video',
    'Ad Campaign',
    'Website / Landing Page'
  ],
  platforms: [
    'Instagram',
    'Facebook',
    'YouTube',
    'LinkedIn',
    'WhatsApp',
    'Google',
    'All Platforms'
  ]
};

export const subscribeToSocialServiceOptions = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(SOCIAL_OPTIONS_LOCAL_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          serviceTypes: Array.isArray(parsed?.serviceTypes) && parsed.serviceTypes.length > 0
            ? parsed.serviceTypes
            : DEFAULT_SOCIAL_SERVICE_OPTIONS.serviceTypes,
          platforms: Array.isArray(parsed?.platforms) && parsed.platforms.length > 0
            ? parsed.platforms
            : DEFAULT_SOCIAL_SERVICE_OPTIONS.platforms
        };
      }
    } catch { }
    return DEFAULT_SOCIAL_SERVICE_OPTIONS;
  };

  onUpdate(getLocal());

  const handleLocalEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('social_service_options_updated', handleLocalEvt);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'social_media_options');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const d = docSnap.data();
        const merged = {
          serviceTypes: Array.isArray(d?.serviceTypes) && d.serviceTypes.length > 0
            ? d.serviceTypes
            : DEFAULT_SOCIAL_SERVICE_OPTIONS.serviceTypes,
          platforms: Array.isArray(d?.platforms) && d.platforms.length > 0
            ? d.platforms
            : DEFAULT_SOCIAL_SERVICE_OPTIONS.platforms
        };
        try {
          localStorage.setItem(SOCIAL_OPTIONS_LOCAL_KEY, JSON.stringify(merged));
        } catch { }
        onUpdate(merged);
      }
    }, (err) => {
      console.warn('Social options snapshot note:', err.message);
    });
  } catch (err) {
    console.warn('Social options setup note:', err.message);
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('social_service_options_updated', handleLocalEvt);
    }
  };
};

export const saveSocialServiceOptionsToFirestore = async (optionsData) => {
  const clean = {
    serviceTypes: Array.isArray(optionsData?.serviceTypes) ? optionsData.serviceTypes.filter(Boolean) : DEFAULT_SOCIAL_SERVICE_OPTIONS.serviceTypes,
    platforms: Array.isArray(optionsData?.platforms) ? optionsData.platforms.filter(Boolean) : DEFAULT_SOCIAL_SERVICE_OPTIONS.platforms
  };
  try {
    localStorage.setItem(SOCIAL_OPTIONS_LOCAL_KEY, JSON.stringify(clean));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('social_service_options_updated'));
    }
  } catch { }

  try {
    const docRef = doc(db, 'site_settings', 'social_media_options');
    await setDoc(docRef, { ...clean, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Saving social service options Firestore note:', err.message);
    return false;
  }
};

// ── Social Media Growth Studio Pricing Plans ──
const GROWTH_PLANS_LOCAL_KEY = 'visualblink_growth_plans';

export const DEFAULT_GROWTH_PLANS_CONFIG = {
  eyebrow: 'FLEXIBLE PLANS FOR YOUR GROWTH',
  headingPrefix: 'Choose the',
  headingHighlight: 'Perfect',
  headingSuffix: 'Plan',
  subtitle: 'Powerful social media marketing, reels & creative design plans built for brands, freelancers and growing teams.',
  topCtaText: 'Get Started',
  tabs: [
    { id: 'monthly', label: 'Monthly' },
    { id: 'combos', label: 'Combos' },
    { id: 'long_term', label: 'Long term' }
  ],
  trustItems: [
    { id: 't1', label: 'Secure & Reliable', icon: 'shield' },
    { id: 't2', label: 'Dedicated Creative Team', icon: 'zap' },
    { id: 't3', label: '24/7 Priority Support', icon: 'headphones' },
    { id: 't4', label: 'Trusted by 10,000+ Clients', icon: 'heart' }
  ],
  plans: [
    {
      id: 'plan_basic_monthly',
      tabId: 'monthly',
      name: 'Basic',
      description: 'Essential social media creatives & page setup for startups and local businesses.',
      price: 1999,
      originalPrice: 2999,
      periodLabel: '/mo',
      taxNote: 'Inclusive of all taxes',
      badgeText: '',
      icon: 'rocket',
      cardTheme: 'light',
      ctaStyle: 'outline',
      ctaText: 'Get Basic',
      active: true,
      features: [
        '8 Custom Branded Social Posts',
        '2 Engaging Reels / Short Videos',
        'Hashtag Strategy & Captions',
        'Festival & Offer Creative Pack',
        'Instagram & Facebook Scheduling',
        'WhatsApp Direct Support'
      ]
    },
    {
      id: 'plan_standard_monthly',
      tabId: 'monthly',
      name: 'Standard',
      description: 'More creative power & reels for growing brands building consistent audience reach.',
      price: 3999,
      originalPrice: 5499,
      periodLabel: '/mo',
      taxNote: 'Inclusive of all taxes',
      badgeText: '',
      icon: 'diamond',
      cardTheme: 'light',
      ctaStyle: 'outline',
      ctaText: 'Get Standard',
      active: true,
      features: [
        '12 Custom Posts + Carousels',
        '4 High-Retention Edited Reels',
        'Instagram Story Highlights & Covers',
        'Competitor & Trend Research',
        'Meta Boost / Ad Guidance',
        'Priority 24-Hour Turnaround'
      ]
    },
    {
      id: 'plan_premium_monthly',
      tabId: 'monthly',
      name: 'Premium',
      description: 'Full access to high-converting reels, daily presence & lead generation setup.',
      price: 6999,
      originalPrice: 9999,
      periodLabel: '/mo',
      taxNote: 'Inclusive of all taxes',
      badgeText: 'POPULAR',
      icon: 'crown',
      cardTheme: 'light',
      ctaStyle: 'gradient',
      ctaText: 'Get Premium',
      active: true,
      features: [
        '20 Custom Branded Posts & Carousels',
        '8 Dynamic Motion & Hook Reels',
        'Meta Ads Campaign Management',
        'Google Business Profile Updates',
        'WhatsApp Marketing Broadcast Templates',
        'Monthly Analytics & Strategy Call'
      ]
    },
    {
      id: 'plan_team_monthly',
      tabId: 'monthly',
      name: 'Premium Studio',
      description: 'Complete done-for-you agency growth suite for high-volume brands & enterprises.',
      price: 11999,
      originalPrice: 17999,
      periodLabel: '/mo',
      taxNote: 'Inclusive of all taxes',
      badgeText: 'MOST POPULAR',
      icon: 'users',
      cardTheme: 'dark',
      ctaStyle: 'white',
      ctaText: 'Get Premium Studio',
      active: true,
      features: [
        '30 Custom Posts + Daily Story Updates',
        '12 Pro Edited Reels with Motion & SFX',
        'Full Meta & Google Lead Ad Management',
        'Dedicated Brand Designer & Account Lead',
        'Conversion Landing Page Optimization',
        '24/7 Priority Studio Support'
      ]
    },
    {
      id: 'plan_combo_launch',
      tabId: 'combos',
      name: 'Brand Launch Combo',
      description: 'Logo, business stationery creatives + 15 launch social posts & reel pack.',
      price: 4999,
      originalPrice: 7499,
      periodLabel: '/combo',
      taxNote: 'Inclusive of all taxes',
      badgeText: 'POPULAR',
      icon: 'zap',
      cardTheme: 'light',
      ctaStyle: 'gradient',
      ctaText: 'Get Brand Combo',
      active: true,
      features: [
        'Instagram & Facebook Profile Makeover',
        '15 Launch Posts + Story Templates',
        '3 Promotional Intro Reels',
        'WhatsApp Catalog & Auto-Reply Copy',
        'Editable Canva/Print Logo Kit'
      ]
    },
    {
      id: 'plan_longterm_annual',
      tabId: 'long_term',
      name: '6-Month Growth Partner',
      description: 'Lock in half-yearly brand management & save 25% on ongoing creatives and reels.',
      price: 29999,
      originalPrice: 41999,
      periodLabel: '/6 months',
      taxNote: 'Inclusive of all taxes',
      badgeText: 'MOST POPULAR',
      icon: 'trending',
      cardTheme: 'dark',
      ctaStyle: 'white',
      ctaText: 'Lock 6-Month Plan',
      active: true,
      features: [
        'Everything in Monthly Premium Plan',
        '6 Months Uninterrupted Brand Calendar',
        'Meta & Google Ads Funnel Audits',
        'Festive Campaigns Pre-Built Ahead of Time',
        'Free Visiting Card & Brochure Print Credit'
      ]
    }
  ]
};

const normalizeGrowthPlansConfig = (raw) => {
  if (!raw || typeof raw !== 'object') return DEFAULT_GROWTH_PLANS_CONFIG;
  return {
    eyebrow: raw.eyebrow || DEFAULT_GROWTH_PLANS_CONFIG.eyebrow,
    headingPrefix: raw.headingPrefix ?? DEFAULT_GROWTH_PLANS_CONFIG.headingPrefix,
    headingHighlight: raw.headingHighlight ?? DEFAULT_GROWTH_PLANS_CONFIG.headingHighlight,
    headingSuffix: raw.headingSuffix ?? DEFAULT_GROWTH_PLANS_CONFIG.headingSuffix,
    subtitle: raw.subtitle || DEFAULT_GROWTH_PLANS_CONFIG.subtitle,
    topCtaText: raw.topCtaText || DEFAULT_GROWTH_PLANS_CONFIG.topCtaText,
    tabs: Array.isArray(raw.tabs) && raw.tabs.length > 0 ? raw.tabs : DEFAULT_GROWTH_PLANS_CONFIG.tabs,
    trustItems: Array.isArray(raw.trustItems) && raw.trustItems.length > 0 ? raw.trustItems : DEFAULT_GROWTH_PLANS_CONFIG.trustItems,
    plans: Array.isArray(raw.plans) ? raw.plans : DEFAULT_GROWTH_PLANS_CONFIG.plans
  };
};

export const subscribeToGrowthPlansConfig = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(GROWTH_PLANS_LOCAL_KEY);
      return stored ? normalizeGrowthPlansConfig(JSON.parse(stored)) : DEFAULT_GROWTH_PLANS_CONFIG;
    } catch {
      return DEFAULT_GROWTH_PLANS_CONFIG;
    }
  };

  onUpdate(getLocal());

  const handleLocalEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('growth_plans_updated', handleLocalEvt);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'growth_plans');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const normalized = normalizeGrowthPlansConfig(docSnap.data());
        try {
          localStorage.setItem(GROWTH_PLANS_LOCAL_KEY, JSON.stringify(normalized));
        } catch { }
        onUpdate(normalized);
      }
    }, (err) => {
      console.warn('Growth plans snapshot note:', err.message);
    });
  } catch (err) {
    console.warn('Growth plans setup note:', err.message);
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('growth_plans_updated', handleLocalEvt);
    }
  };
};

export const saveGrowthPlansConfigToFirestore = async (configData) => {
  const normalized = normalizeGrowthPlansConfig(configData);
  try {
    localStorage.setItem(GROWTH_PLANS_LOCAL_KEY, JSON.stringify(normalized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('growth_plans_updated'));
    }
  } catch { }

  try {
    const docRef = doc(db, 'site_settings', 'growth_plans');
    await setDoc(docRef, { ...normalized, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Saving growth plans Firestore note:', err.message);
    return false;
  }
};

// ── Homepage Instagram Reels ("Moments That Inspire Us") ──
const INSTAGRAM_REELS_LOCAL_KEY = 'visualblink_instagram_reels';
const INSTAGRAM_REELS_SETTINGS_KEY = 'visualblink_instagram_reels_settings';

export const DEFAULT_INSTAGRAM_REELS_SETTINGS = {
  eyebrow: 'VISUAL BLINK ON INSTAGRAM',
  headingPrefix: 'Moments That',
  headingHighlight: 'Inspire Us',
  subtitle: 'Watch our official reels & discover custom printing, packaging & brand creatives in motion.',
  instagramHandle: '@visualblink',
  instagramProfileUrl: 'https://www.instagram.com/visualblink',
  ctaLabel: 'FOLLOW OUR REELS'
};

export const DEFAULT_INSTAGRAM_REELS = [
  {
    id: 'vb_reel_1',
    title: 'Gold Foil & Spot UV Visiting Cards',
    video: '',
    poster: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=640',
    url: 'https://www.instagram.com/',
    tag: 'Print Studio',
    duration: '0:25',
    order: 10,
    isDefault: true
  },
  {
    id: 'vb_reel_2',
    title: 'Custom Rigid & Corrugated Packaging Unboxing',
    video: '',
    poster: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=640',
    url: 'https://www.instagram.com/',
    tag: 'Packaging',
    duration: '0:32',
    order: 20,
    isDefault: true
  },
  {
    id: 'vb_reel_3',
    title: 'High-Speed Offset Brochure Printing',
    video: '',
    poster: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=640',
    url: 'https://www.instagram.com/',
    tag: 'Offset Press',
    duration: '0:38',
    order: 30,
    isDefault: true
  },
  {
    id: 'vb_reel_4',
    title: 'Viral Reel Editing & Brand Content Studio',
    video: '',
    poster: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=640',
    url: 'https://www.instagram.com/',
    tag: 'Growth Studio',
    duration: '0:28',
    order: 40,
    isDefault: true
  },
  {
    id: 'vb_reel_5',
    title: 'Corporate Diaries & Welcome Gift Sets',
    video: '',
    poster: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=640',
    url: 'https://www.instagram.com/',
    tag: 'Corporate Gifts',
    duration: '0:35',
    order: 50,
    isDefault: true
  }
];

export const subscribeToInstagramReels = (onUpdate, onError) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(INSTAGRAM_REELS_LOCAL_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { }
    return DEFAULT_INSTAGRAM_REELS;
  };

  onUpdate(getLocal());

  const handleLocalEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('instagram_reels_updated', handleLocalEvt);
  }

  let unsub = () => { };
  try {
    const reelsRef = collection(db, 'instagram_reels');
    unsub = onSnapshot(
      reelsRef,
      (snapshot) => {
        if (snapshot.empty) {
          onUpdate(DEFAULT_INSTAGRAM_REELS);
        } else {
          const items = snapshot.docs.map((docSnap) => ({
            id: docSnap.id,
            ...docSnap.data()
          }));
          items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          try {
            localStorage.setItem(INSTAGRAM_REELS_LOCAL_KEY, JSON.stringify(items));
          } catch { }
          onUpdate(items);
        }
      },
      (err) => {
        console.warn('Could not listen to instagram_reels:', err.message);
        if (onError) onError(err);
        onUpdate(getLocal());
      }
    );
  } catch (err) {
    console.warn('Instagram reels setup note:', err.message);
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('instagram_reels_updated', handleLocalEvt);
    }
  };
};

export const addInstagramReel = async (data) => {
  const payload = {
    title: (data.title || '').trim(),
    video: (data.video || '').trim(),
    poster: (data.poster || '').trim(),
    url: (data.url || '').trim(),
    tag: (data.tag || 'Print Studio').trim(),
    duration: (data.duration || '0:30').trim(),
    order: Number(data.order) || Date.now()
  };

  const docRef = await addDoc(collection(db, 'instagram_reels'), {
    ...payload,
    createdAt: serverTimestamp()
  });

  try {
    const current = JSON.parse(localStorage.getItem(INSTAGRAM_REELS_LOCAL_KEY) || '[]');
    const next = [...(Array.isArray(current) ? current : []), { id: docRef.id, ...payload }];
    next.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    localStorage.setItem(INSTAGRAM_REELS_LOCAL_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('instagram_reels_updated'));
  } catch { }

  return docRef.id;
};

export const updateInstagramReel = async (id, data) => {
  const { isDefault, ...rest } = data || {};
  const docRef = doc(db, 'instagram_reels', String(id));
  await updateDoc(docRef, {
    ...rest,
    updatedAt: serverTimestamp()
  });
};

export const deleteInstagramReel = async (id) => {
  await deleteDoc(doc(db, 'instagram_reels', String(id)));
};

export const reorderInstagramReels = async (reelsArray) => {
  await Promise.all(
    (reelsArray || []).map((reel, index) => {
      if (!reel?.id || reel.isDefault) return Promise.resolve();
      const docRef = doc(db, 'instagram_reels', String(reel.id));
      return updateDoc(docRef, { order: (index + 1) * 10 });
    })
  );
};

export const subscribeToInstagramReelsSettings = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(INSTAGRAM_REELS_SETTINGS_KEY);
      return stored ? { ...DEFAULT_INSTAGRAM_REELS_SETTINGS, ...JSON.parse(stored) } : DEFAULT_INSTAGRAM_REELS_SETTINGS;
    } catch {
      return DEFAULT_INSTAGRAM_REELS_SETTINGS;
    }
  };

  onUpdate(getLocal());

  const handleEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('instagram_reels_settings_updated', handleEvt);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'instagram_reels');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const merged = { ...DEFAULT_INSTAGRAM_REELS_SETTINGS, ...docSnap.data() };
        try {
          localStorage.setItem(INSTAGRAM_REELS_SETTINGS_KEY, JSON.stringify(merged));
        } catch { }
        onUpdate(merged);
      }
    });
  } catch (err) {
    console.warn('Instagram reels settings note:', err.message);
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('instagram_reels_settings_updated', handleEvt);
    }
  };
};

export const saveInstagramReelsSettingsToFirestore = async (settingsData) => {
  const merged = { ...DEFAULT_INSTAGRAM_REELS_SETTINGS, ...settingsData };
  try {
    localStorage.setItem(INSTAGRAM_REELS_SETTINGS_KEY, JSON.stringify(merged));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('instagram_reels_settings_updated'));
    }
  } catch { }

  try {
    await setDoc(doc(db, 'site_settings', 'instagram_reels'), { ...merged, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Saving instagram reels settings note:', err.message);
    return false;
  }
};

export const updateOrderStatusInFirestore = async (orderId, newStatus) => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (err) {
    console.warn("Updating order status in local state:", err.message);
    return false;
  }
};

// ── Default Homepage Settings & Catalog Options ──
export const DEFAULT_HOMEPAGE_SETTINGS = {
  hero: {
    eyebrowText: "PRINTING MEETS CREATIVITY",
    headlineLine1: "Ideas in Print.",
    headlineLine2: "Impact in Real Life.",
    description: "Premium printing and design solutions for businesses, events and everyday needs.",
    bannerImage: "/hero_banner.png",
    badgeText: "",
    productTitle: "Visual BLINK Print Studio",
    productSubtitle: "Turning your ideas into prints that people remember.",
    ratingText: "4.98 / 5.0 Rating",
    ratingSubtext: "From 50,000+ Verified Clients",
    primaryCtaText: "Explore Products",
    secondaryCtaText: "Get Custom Quote",
    autoPlay: true,
    autoPlayInterval: 4500,
    slides: [
      {
        id: "hero_slide_1",
        title: "VisualBlink Custom Printing & Branding",
        image: "/hero_banner.png",
        mobileImage: "",
        linkUrl: "products",
        badgeText: "",
        active: true,
      },
    ],
  },
  categoriesSection: {
    badgeText: "OUR PRODUCTS",
    headingLine1: "Shop by",
    headingHighlight: "Category",
    description: "Explore our wide range of premium printing products engineered for high precision and vibrant colors.",
    categories: [
      {
        id: "cat_1",
        name: 'Business Cards',
        sub: 'Premium quality cards with foil & matte finishes',
        img: 'https://images.unsplash.com/photo-1612831819695-7e71f5ccf16c?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiCreditCard',
      },
      {
        id: "cat_2",
        name: 'Brochures & Flyers',
        sub: 'Professional marketing & tri-fold materials',
        img: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiBookOpen',
      },
      {
        id: "cat_3",
        name: 'Posters & Banners',
        sub: 'Large format outdoor & event displays',
        img: 'https://images.unsplash.com/photo-1608502374980-67d5c35a5302?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiTv',
      },
      {
        id: "cat_4",
        name: 'Invitations & Cards',
        sub: 'Special occasions & luxury embossed cards',
        img: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiGift',
      },
      {
        id: "cat_5",
        name: 'Stickers & Labels',
        sub: 'Custom die-cut vinyl & roll labels',
        img: 'https://images.unsplash.com/photo-1591981730169-05e8e57a7c04?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiTag',
      },
      {
        id: "cat_6",
        name: 'Custom Packaging',
        sub: 'Custom mailer boxes, pouches & packaging',
        img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiBox',
      },
      {
        id: "cat_7",
        name: 'Stationery',
        sub: 'Branded letterheads, envelopes & notebooks',
        img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiFileText',
      },
      {
        id: "cat_8",
        name: 'Photo Printing',
        sub: 'High quality prints & canvas frames',
        img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&q=80&w=600',
        iconName: 'FiImage',
      },
    ]
  },
  promoBannerSlider: {
    autoPlayInterval: 4500,
    banners: [
      {
        id: 'promo_1',
        badge: "LET'S CREATE TOGETHER",
        title: 'Bring Your Ideas to Life with Premium Prints.',
        subtitle: 'High-quality prints with professional design support, custom finishes, and express dispatch.',
        image: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&q=80&w=1600',
        ctaText: 'Get Quote Now',
        ctaLink: 'quote',
        secondaryCtaText: 'Explore Products',
        secondaryCtaLink: 'products'
      },
      {
        id: 'promo_2',
        badge: 'LUXURY PACKAGING STUDIO',
        title: 'Custom Rigid Boxes & Mailer Packaging.',
        subtitle: 'Transform your unboxing experience with bespoke shapes, foil debossing, and eco-friendly cardstock.',
        image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=1600',
        ctaText: 'Shop Packaging',
        ctaLink: 'products?category=Corporate Gifting',
        secondaryCtaText: 'Custom Size Box',
        secondaryCtaLink: 'quote'
      },
      {
        id: 'promo_3',
        badge: 'VOLUME COMMERCIAL PRINTING',
        title: 'High-Impact Promotional Flyers & Leaflets.',
        subtitle: 'Vibrant full-color promotional flyers, catalogues, and brochures printed on premium art paper at direct factory rates.',
        image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=1600',
        ctaText: 'View Product Catalog',
        ctaLink: 'products',
        secondaryCtaText: 'Bulk Enquiry',
        secondaryCtaLink: 'quote'
      }
    ]
  }
};

export const DEFAULT_CATALOG_OPTIONS = {
  paperStock: [
    { name: '350 GSM Matte Art Card', priceModifier: 0 },
    { name: '400 GSM Velvet Soft-Touch Card', priceModifier: 1.5 },
    { name: '300 GSM Recycled Kraft Board', priceModifier: 0.8 },
    { name: '450 GSM Ultra-Heavy Cotton Card', priceModifier: 2.5 },
    { name: '250 GSM Glossy Coated Paper', priceModifier: -0.5 },
    { name: 'Translucent Frosted Poly Plastic', priceModifier: 3.0 },
    { name: 'Waterproof Synthetic Plastic Sheet', priceModifier: 2.2 }
  ],
  finishes: [
    { name: 'Matte Lamination', priceModifier: 0 },
    { name: 'Gloss Lamination', priceModifier: 0.5 },
    { name: 'Velvet Soft-Touch Lamination', priceModifier: 1.2 },
    { name: 'Raised 3D Gold Foil Stamping', priceModifier: 2.5 },
    { name: 'Metallic Silver Hot Stamping', priceModifier: 2.2 },
    { name: 'Rose Gold Foil Finish', priceModifier: 2.8 },
    { name: 'Holographic Rainbow Laser Foil', priceModifier: 3.5 },
    { name: 'Selective Gloss Spot UV', priceModifier: 1.5 },
    { name: '3D Embossed Raised UV Texture', priceModifier: 2.8 },
    { name: 'Blind Letterpress Embossing', priceModifier: 3.0 },
    { name: 'Custom Contour Die-Cutting', priceModifier: 2.0 }
  ],
  sides: [
    { name: 'Single-sided Print (1/0 CMYK)', priceModifier: 0 },
    { name: 'Double-sided Print (4/4 CMYK)', priceModifier: 1.5 },
    { name: 'Double-sided (4/4 + Metallic Spot)', priceModifier: 2.5 }
  ],
  corners: [
    { name: 'Standard Square Corners', priceModifier: 0 },
    { name: '3mm Rounded Corners (4 Edges)', priceModifier: 0.5 },
    { name: '6mm Rounded Corners (4 Edges)', priceModifier: 0.8 },
    { name: 'Beveled Edge Cutting', priceModifier: 1.2 },
    { name: 'Custom Die-Cut Shape', priceModifier: 2.5 }
  ],
  lamination: [
    { name: 'No Lamination Coating', priceModifier: 0 },
    { name: 'Thermal Gloss Lamination', priceModifier: 0.5 },
    { name: 'Scratch-Resistant Matte Lamination', priceModifier: 0.8 },
    { name: 'Velvet Soft-Touch Lamination', priceModifier: 1.5 },
    { name: 'Anti-Bacterial Protective Film', priceModifier: 2.0 }
  ],
  sizeFormat: [
    { name: 'Standard Business Card (90x55mm)', priceModifier: 0 },
    { name: 'US Standard Card (89x51mm)', priceModifier: 0 },
    { name: 'Square Mini Card (60x60mm)', priceModifier: 0.3 },
    { name: 'Slim Euro Format (90x45mm)', priceModifier: 0.3 },
    { name: 'Foldable 4-Panel Tent Card (90x110mm)', priceModifier: 1.8 },
    { name: 'Custom Bespoke Cut Size', priceModifier: 2.5 }
  ],
  foilAccents: [
    { name: 'No Metallic Foil Accent', priceModifier: 0 },
    { name: 'Raised 3D Gold Foil Accent', priceModifier: 2.2 },
    { name: 'Raised 3D Silver Foil Accent', priceModifier: 2.0 },
    { name: 'Rose Gold Luxury Metallic Foil', priceModifier: 2.5 },
    { name: 'Holographic Laser Diffraction Foil', priceModifier: 3.0 },
    { name: 'Copper Bronze Metallic Foil', priceModifier: 2.2 },
    { name: 'Emerald Green Metallic Foil', priceModifier: 2.5 }
  ],
  spotUV: [
    { name: 'No Spot UV Gloss', priceModifier: 0 },
    { name: 'Single-Sided Spot UV Logo Accent', priceModifier: 1.2 },
    { name: 'Double-Sided Spot UV Pattern', priceModifier: 2.0 },
    { name: '3D High-Build Embossed UV Glass', priceModifier: 2.8 }
  ],
  bindingStyle: [
    { name: 'No Binding (Loose Sheets)', priceModifier: 0 },
    { name: 'Saddle-Stitch Wire Staple', priceModifier: 1.0 },
    { name: 'Perfect Glue Book Binding', priceModifier: 2.5 },
    { name: 'Spiral Twin-Loop Wire-O', priceModifier: 2.0 },
    { name: 'Hardcover Case Bound', priceModifier: 5.0 }
  ],
  proofService: [
    { name: 'Print-Ready Artwork (Self Upload)', priceModifier: 0 },
    { name: 'Prepress CMYK Digital Soft Proof (+₹99)', priceModifier: 0.5 },
    { name: 'Full Graphic Designer Support (+₹299)', priceModifier: 1.5 },
    { name: 'Physical Printed Hardcopy Sample Proof (+₹499)', priceModifier: 3.0 }
  ],
  packagingStyle: [
    { name: 'Standard Eco Bulk Shrink Wrap', priceModifier: 0 },
    { name: 'Acrylic Clear Desk Presentation Box', priceModifier: 1.2 },
    { name: 'Luxury Rigid Gift Packaging Box', priceModifier: 3.5 },
    { name: 'Custom Branded Sleeve Outer Packaging', priceModifier: 2.0 }
  ],
  customAreaPricing: [


  ]
};

// ── Firestore Subscriptions for Homepage Settings & Catalog Options ──
const HOMEPAGE_SETTINGS_KEY = 'visualblink_homepage_settings';
const CATALOG_OPTIONS_KEY = 'visualblink_catalog_options';

export const subscribeToHomepageSettings = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(HOMEPAGE_SETTINGS_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_HOMEPAGE_SETTINGS;
    } catch (e) {
      return DEFAULT_HOMEPAGE_SETTINGS;
    }
  };

  // Immediate synchronous emit from local storage cache
  onUpdate(getLocal());

  try {
    const docRef = doc(db, 'site_settings', 'homepage');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const firestoreData = docSnap.data();
        try {
          localStorage.setItem(HOMEPAGE_SETTINGS_KEY, JSON.stringify(firestoreData));
        } catch (e) { }
        onUpdate(firestoreData);
      } else {
        onUpdate(getLocal());
      }
    }, (err) => {
      console.warn("Homepage settings listener note:", err.message);
      onUpdate(getLocal());
    });
  } catch (err) {
    onUpdate(getLocal());
    return () => { };
  }
};

export const subscribeToHomepageCategories = (onUpdate) => {
  try {
    const q = query(collection(db, 'homepage_categories'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(data);
    }, () => onUpdate([]));
  } catch (err) {
    onUpdate([]);
    return () => { };
  }
};

export const saveHomepageCategory = async (data) => {
  try {
    const id = data.id || Date.now().toString();
    await setDoc(doc(db, 'homepage_categories', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    return false;
  }
};

export const deleteHomepageCategory = async (id) => {
  try {
    await deleteDoc(doc(db, 'homepage_categories', id));
    return true;
  } catch (err) {
    return false;
  }
};

export const subscribeToHomepageStats = (onUpdate) => {
  try {
    const q = query(collection(db, 'homepage_stats'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(data);
    }, () => onUpdate([]));
  } catch (err) {
    onUpdate([]);
    return () => { };
  }
};

export const saveHomepageStat = async (data) => {
  try {
    const id = data.id || Date.now().toString();
    await setDoc(doc(db, 'homepage_stats', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    return false;
  }
};

export const deleteHomepageStat = async (id) => {
  try {
    await deleteDoc(doc(db, 'homepage_stats', id));
    return true;
  } catch (err) {
    return false;
  }
};

export const subscribeToHomepageTestimonials = (onUpdate) => {
  try {
    const q = query(collection(db, 'homepage_testimonials'));
    return onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      onUpdate(data);
    }, () => onUpdate([]));
  } catch (err) {
    onUpdate([]);
    return () => { };
  }
};

export const saveHomepageTestimonial = async (data) => {
  try {
    const id = data.id || Date.now().toString();
    await setDoc(doc(db, 'homepage_testimonials', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    return false;
  }
};

export const deleteHomepageTestimonial = async (id) => {
  try {
    await deleteDoc(doc(db, 'homepage_testimonials', id));
    return true;
  } catch (err) {
    return false;
  }
};

const HOMEPAGE_BLOGS_LOCAL_KEY = 'visualblink_homepage_blogs';

export const subscribeToHomepageBlogs = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(HOMEPAGE_BLOGS_LOCAL_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { }
    return null;
  };

  const cached = getLocal();
  if (cached) onUpdate(cached);

  const handleEvt = () => {
    const next = getLocal();
    if (next) onUpdate(next);
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('homepage_blogs_updated', handleEvt);
  }

  let unsub = () => { };
  try {
    const q = query(collection(db, 'homepage_blogs'));
    unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() || {};
        const fallbackSlug = (d.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        return {
          ...d,
          id: docSnap.id,
          slug: d.slug || d.url || fallbackSlug || docSnap.id,
          url: d.url || d.slug || fallbackSlug || docSnap.id
        };
      });
      try {
        if (data.length > 0) {
          localStorage.setItem(HOMEPAGE_BLOGS_LOCAL_KEY, JSON.stringify(data));
        }
      } catch { }
      onUpdate(data);
    }, () => onUpdate(cached || []));
  } catch (err) {
    onUpdate(cached || []);
  }

  return () => {
    if (typeof unsub === 'function') unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('homepage_blogs_updated', handleEvt);
    }
  };
};

export const saveHomepageBlog = async (data) => {
  const cleanSlug = (data.slug || data.url || data.title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const id = data.id || `blog_${Date.now()}`;
  const payload = {
    ...data,
    id,
    slug: cleanSlug || id,
    url: cleanSlug || id
  };

  try {
    const stored = JSON.parse(localStorage.getItem(HOMEPAGE_BLOGS_LOCAL_KEY) || '[]');
    const arr = Array.isArray(stored) ? stored : [];
    const idx = arr.findIndex((b) => b.id === id);
    const next = idx >= 0 ? arr.map((b, i) => (i === idx ? payload : b)) : [payload, ...arr];
    localStorage.setItem(HOMEPAGE_BLOGS_LOCAL_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('homepage_blogs_updated'));
  } catch { }

  try {
    await setDoc(doc(db, 'homepage_blogs', id), { ...payload, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err) {
    return false;
  }
};

export const deleteHomepageBlog = async (id) => {
  try {
    const stored = JSON.parse(localStorage.getItem(HOMEPAGE_BLOGS_LOCAL_KEY) || '[]');
    if (Array.isArray(stored)) {
      localStorage.setItem(HOMEPAGE_BLOGS_LOCAL_KEY, JSON.stringify(stored.filter((b) => b.id !== id)));
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('homepage_blogs_updated'));
    }
  } catch { }
  try {
    await deleteDoc(doc(db, 'homepage_blogs', id));
    return true;
  } catch (err) {
    return false;
  }
};

// ── Our Works Showcase Gallery (Dynamic Photos & Captions) ──
const OUR_WORKS_LOCAL_KEY = 'visualblink_our_works';

export const DEFAULT_OUR_WORKS = [
  {
    id: 'work_1',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=1000',
    title: 'Gold Foil & Embossed Visiting Cards',
    category: 'Visiting Cards',
    order: 10,
    active: true,
    isDefault: true
  },
  {
    id: 'work_2',
    image: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&q=80&w=1000',
    title: 'Custom Die-Cut Branded Packaging Boxes',
    category: 'Packaging',
    order: 20,
    active: true,
    isDefault: true
  },
  {
    id: 'work_3',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=1000',
    title: 'Corporate Brochures & Lookbook Offset Print',
    category: 'Brochures & Catalogs',
    order: 30,
    active: true,
    isDefault: true
  },
  {
    id: 'work_4',
    image: 'https://images.unsplash.com/photo-1572375992501-4b0892d50c69?auto=format&fit=crop&q=80&w=1000',
    title: 'Roll Stickers & Waterproof Product Labels',
    category: 'Stickers & Labels',
    order: 40,
    active: true,
    isDefault: true
  },
  {
    id: 'work_5',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=1000',
    title: 'Luxury Wedding Cards & Welcome Kit Prints',
    category: 'Invitations & Kits',
    order: 50,
    active: true,
    isDefault: true
  },
  {
    id: 'work_6',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=1000',
    title: 'Branded Office Stationery & Letterheads',
    category: 'Corporate Stationery',
    order: 60,
    active: true,
    isDefault: true
  }
];

export const subscribeToOurWorks = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(OUR_WORKS_LOCAL_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch { }
    return DEFAULT_OUR_WORKS;
  };

  onUpdate(getLocal());

  const handleEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('our_works_updated', handleEvt);
  }

  let unsub = () => { };
  try {
    unsub = onSnapshot(
      collection(db, 'our_works'),
      (snapshot) => {
        if (snapshot.empty) {
          onUpdate(DEFAULT_OUR_WORKS);
        } else {
          const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
          try {
            localStorage.setItem(OUR_WORKS_LOCAL_KEY, JSON.stringify(list));
          } catch { }
          onUpdate(list);
        }
      },
      () => onUpdate(getLocal())
    );
  } catch {
    onUpdate(getLocal());
  }

  return () => {
    if (typeof unsub === 'function') unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('our_works_updated', handleEvt);
    }
  };
};

export const addOurWorkItem = async (data) => {
  const payload = {
    image: (data.image || '').trim(),
    title: (data.title || '').trim(),
    category: (data.category || 'Featured Print').trim(),
    order: Number(data.order) || Date.now(),
    active: data.active !== false
  };
  const docRef = await addDoc(collection(db, 'our_works'), {
    ...payload,
    createdAt: serverTimestamp()
  });
  try {
    const cur = JSON.parse(localStorage.getItem(OUR_WORKS_LOCAL_KEY) || '[]');
    const next = [...(Array.isArray(cur) ? cur : []), { id: docRef.id, ...payload }];
    next.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    localStorage.setItem(OUR_WORKS_LOCAL_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('our_works_updated'));
  } catch { }
  return docRef.id;
};

export const updateOurWorkItem = async (id, data) => {
  const { isDefault, ...rest } = data || {};
  await updateDoc(doc(db, 'our_works', String(id)), {
    ...rest,
    updatedAt: serverTimestamp()
  });
};

export const deleteOurWorkItem = async (id) => {
  await deleteDoc(doc(db, 'our_works', String(id)));
};

export const reorderOurWorks = async (worksArray) => {
  await Promise.all(
    (worksArray || []).map((w, idx) => {
      if (!w?.id || w.isDefault) return Promise.resolve();
      return updateDoc(doc(db, 'our_works', String(w.id)), { order: (idx + 1) * 10 });
    })
  );
};

export const saveHomepageSettingsToFirestore = async (settingsData) => {
  try {
    localStorage.setItem(HOMEPAGE_SETTINGS_KEY, JSON.stringify(settingsData));
    window.dispatchEvent(new Event('homepage_settings_updated'));
  } catch (e) { }

  try {
    const docRef = doc(db, 'site_settings', 'homepage');
    await setDoc(docRef, {
      ...settingsData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Saving homepage settings note:", err.message);
    return false;
  }
};

export const subscribeToCatalogOptions = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(CATALOG_OPTIONS_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_CATALOG_OPTIONS;
    } catch (e) {
      return DEFAULT_CATALOG_OPTIONS;
    }
  };

  onUpdate(getLocal());

  try {
    const docRef = doc(db, 'site_settings', 'catalog_options');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const firestoreData = docSnap.data();
        try {
          localStorage.setItem(CATALOG_OPTIONS_KEY, JSON.stringify(firestoreData));
        } catch (e) { }
        onUpdate(firestoreData);
      } else {
        onUpdate(getLocal());
      }
    }, (err) => {
      console.warn("Catalog options listener note:", err.message);
      onUpdate(getLocal());
    });
  } catch (err) {
    onUpdate(getLocal());
    return () => { };
  }
};

export const saveCatalogOptionsToFirestore = async (optionsData) => {
  try {
    localStorage.setItem(CATALOG_OPTIONS_KEY, JSON.stringify(optionsData));
    window.dispatchEvent(new Event('catalog_options_updated'));
  } catch (e) { }

  try {
    const docRef = doc(db, 'site_settings', 'catalog_options');
    await setDoc(docRef, {
      ...optionsData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Saving catalog options note:", err.message);
    return false;
  }
};

// ── Megamenu Categories & Subcategories Firestore Sync ──
export const DEFAULT_MEGAMENU_CATEGORIES = [
  {
    id: 'designing',
    title: 'Designing',
    badge: 'POPULAR',
    categoryQuery: 'Designing',
    iconName: 'FiPenTool',
    items: [
      { id: 'social-media-design', name: 'Social Media Design', search: 'Social Media', tag: 'Posts, Stories & Creatives' },
      { id: 'logo-brand-identity', name: 'Logo & Brand Identity', search: 'Logo Design', tag: 'Brand Guidelines' },
      { id: 'packaging-label-design', name: 'Packaging & Label Design', search: 'Packaging Design', tag: 'Print-Ready Dielines' },
      { id: 'brochure-flyer-design', name: 'Brochure & Flyer Design', search: 'Brochure Design', tag: 'Marketing Creatives' }
    ]
  },
  {
    id: 'printing',
    title: 'Printing',
    badge: null,
    categoryQuery: 'Printing',
    iconName: 'FiPrinter',
    items: [
      { id: 'business-cards', name: 'Business Cards', search: 'Business Cards', tag: '350-450 GSM Luxury' },
      { id: 'brochures-flyers', name: 'Brochures & Flyers', search: 'Brochures & Flyers', tag: 'Tri-fold & Pamphlets' },
      { id: 'banners-standees', name: 'Banners & Standees', search: 'Banners & Standees', tag: 'Flex & Roll-Up' },
      { id: 'stickers-labels', name: 'Stickers & Labels', search: 'Stickers & Labels', tag: 'Waterproof Vinyl' },
      { id: 'bill-books-ncr', name: 'Bill Books & NCR', search: 'Bill Books', tag: 'Carbonless Invoice' },
      { id: 'letterheads-stationery', name: 'Letterheads & Stationery', search: 'Letterheads', tag: 'Executive Papers' },
      { id: 'apparel-merch', name: 'Apparel & Corporate Gifts', search: 'Apparel Gifts', tag: 'T-Shirts, Mugs & Kits' },
      { id: 'custom-packaging-boxes', name: 'Custom Packaging & Boxes', search: 'Packaging', tag: 'Product Cartons' }
    ]
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    badge: 'HOT',
    categoryQuery: 'Digital Marketing',
    iconName: 'FiTrendingUp',
    items: [
      { id: 'social-media-marketing', name: 'Social Media Marketing', search: 'Social Media', tag: 'Instagram, FB & LinkedIn' },
      { id: 'google-business', name: 'Google Business Profile', search: 'Google Business', tag: 'Local SEO & Maps' },
      { id: 'whatsapp-marketing', name: 'WhatsApp Marketing', search: 'WhatsApp Marketing', tag: 'Bulk Campaigns & Automation' },
      { id: 'meta-ads', name: 'Meta Ads Management', search: 'Meta Ads', tag: 'Lead & Sales Funnels' }
    ]
  },
  {
    id: 'video-ai-studio',
    title: 'Video & AI Studio',
    badge: 'NEW',
    categoryQuery: 'Video & AI Studio',
    iconName: 'FiVideo',
    items: [
      { id: 'reel-editing', name: 'Reel Editing', search: 'Reel Editing', tag: 'Short-Form Viral Reels' },
      { id: 'promo-ad-videos', name: 'Promo & Ad Videos', search: 'Promo Video', tag: 'Motion Graphics' },
      { id: 'ai-product-shoots', name: 'AI Product Shoots', search: 'AI Studio', tag: 'Studio Mockups' }
    ]
  },
  {
    id: 'website-business-setup',
    title: 'Website & Business Setup',
    badge: null,
    categoryQuery: 'Website & Business Setup',
    iconName: 'FiMonitor',
    items: [
      { id: 'website-development', name: 'Website Development', search: 'Website Development', tag: 'Business & Portfolio Sites' },
      { id: 'ecommerce-store', name: 'E-Commerce Store Setup', search: 'Ecommerce', tag: 'Online Shop + Payments' },
      { id: 'landing-pages', name: 'High-Converting Landing Pages', search: 'Landing Page', tag: 'Ad Funnels' }
    ]
  },
  {
    id: 'business-packages',
    title: 'Business Packages',
    badge: 'VALUE',
    categoryQuery: 'Business Packages',
    iconName: 'FiBarChart2',
    items: [
      { id: 'business-growth-kit', name: 'Business Software Development', search: 'Business Growth', tag: 'Print + Digital Combo' },
      { id: 'startup-launch-kit', name: 'Startup Launch Kit', search: 'Startup Kit', tag: 'Logo + Cards + Social' }
    ]
  },
  {
    id: 'build-your-own-plan',
    title: 'Build Your Own Plan',
    badge: null,
    categoryQuery: 'Build Your Own Plan',
    iconName: 'FiGrid',
    targetPage: 'quote',
    items: []
  },
  {
    id: 'offers',
    title: 'Offers',
    badge: 'DEALS',
    categoryQuery: 'Offers',
    iconName: 'FiGift',
    items: []
  }
];

const MEGAMENU_CATEGORIES_KEY = 'visualblink_megamenu_categories';
const HEADER_NAV_CONFIG_KEY = 'visualblink_header_nav_config';

export const DEFAULT_HEADER_NAV_CONFIG = {
  showTemplatesLink: true,
  templatesLabel: 'Templates',
  moreLabel: '& More',
};

// ── Storefront Catalog Categories & Subcategories (14 Master Print Categories) ──
const CATALOG_CATEGORIES_KEY = 'visualblink_catalog_categories';

const makeSubcatObj = (catId, name, idx) => ({
  id: `${catId}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || idx}`,
  name,
  search: name,
  tag: 'Print & Custom'
});

const RAW_14_CATALOG_CATEGORIES = [
  {
    id: 'visiting-cards',
    title: 'Visiting Cards',
    subcategories: ['Standard', 'Premium', 'Laminated', 'Textured', 'Spot UV', 'Foil', 'Non-Tearable', 'Transparent', 'Round Corner Cards']
  },
  {
    id: 'business-office-stationery',
    title: 'Business & Office Stationery',
    subcategories: ['Letterheads', 'Bill Books', 'Receipt Books', 'Cash Memo', 'Delivery Challan', 'Envelopes', 'Notepads', 'Rubber Stamps', 'Files & Folders']
  },
  {
    id: 'marketing-materials',
    title: 'Marketing Materials',
    subcategories: ['Flyers', 'Pamphlets', 'Leaflets', 'Brochures', 'Posters', 'Catalogues', 'Menu Cards', 'Tent Cards', 'Door Hangers']
  },
  {
    id: 'banners-signage',
    title: 'Banners & Signage',
    subcategories: ['Flex Banners', 'Vinyl Printing', 'Roll-Up Standees', 'Sunboard Printing', 'One-Way Vision', 'Backlit Flex', 'Shop Boards']
  },
  {
    id: 'stickers-labels',
    title: 'Stickers & Labels',
    subcategories: ['Paper Stickers', 'Vinyl Stickers', 'Waterproof Stickers', 'Transparent Stickers', 'Product Labels', 'Die-Cut Stickers']
  },
  {
    id: 'books-booklets',
    title: 'Books & Booklets',
    subcategories: ['Book Printing', 'Booklets', 'Magazines', 'Prospectus', 'Manuals', 'Reports', 'Spiral Binding', 'Perfect Binding']
  },
  {
    id: 'packaging-branding',
    title: 'Packaging & Branding',
    subcategories: ['Paper Bags', 'Packaging Boxes', 'Hang Tags', 'Thank You Cards', 'Butter Paper', 'Packaging Sleeves']
  },
  {
    id: 'id-cards-accessories',
    title: 'ID Cards & Accessories',
    subcategories: ['School ID Cards', 'Employee ID Cards', 'Lanyards', 'ID Card Holders', 'Membership Cards']
  },
  {
    id: 'invitation-greeting-cards',
    title: 'Invitation & Greeting Cards',
    subcategories: ['Wedding Cards', 'Birthday Invitations', 'Festival Cards', 'Greeting Cards', 'Invitation Envelopes']
  },
  {
    id: 'calendars-diaries',
    title: 'Calendars & Diaries',
    subcategories: ['Wall Calendars', 'Table Calendars', 'Pocket Calendars', 'Diaries', 'Notebooks']
  },
  {
    id: 'customized-gifts',
    title: 'Customized Gifts',
    subcategories: ['Mugs', 'T-Shirts', 'Photo Frames', 'Keychains', 'Cushions', 'Water Bottles', 'Corporate Gifts']
  },
  {
    id: 'photo-art-printing',
    title: 'Photo & Art Printing',
    subcategories: ['Photo Prints', 'Canvas Prints', 'Photo Posters', 'Wall Art', 'Photo Enlargements']
  },
  {
    id: 'design-services',
    title: 'Design Services',
    subcategories: ['Logo Design', 'Visiting Card Design', 'Banner Design', 'Brochure Design', 'Social Media Design']
  },
  {
    id: 'bulk-wholesale-printing',
    title: 'Bulk & Wholesale Printing',
    subcategories: ['Bulk Orders', 'Reseller Printing', 'Custom Printing', 'Request a Quotation']
  }
];

export const DEFAULT_CATALOG_CATEGORIES = RAW_14_CATALOG_CATEGORIES.map((cat) => ({
  id: cat.id,
  title: cat.title,
  categoryQuery: cat.title,
  items: cat.subcategories.map((name, idx) => makeSubcatObj(cat.id, name, idx))
}));

const normalizeCatalogCategories = (cats) => {
  if (!Array.isArray(cats) || cats.length === 0) return DEFAULT_CATALOG_CATEGORIES;
  return cats.map((cat, idx) => {
    const title = (cat?.title || cat?.name || `Category ${idx + 1}`).trim();
    const id = cat?.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat_${idx}`;
    const rawItems = Array.isArray(cat?.items)
      ? cat.items
      : (Array.isArray(cat?.subcategories) ? cat.subcategories : []);
    const items = rawItems.map((sub, sIdx) => {
      const subName = typeof sub === 'string' ? sub : (sub?.name || sub?.title || '');
      const subId = (typeof sub === 'object' && sub?.id)
        ? sub.id
        : `${id}_${subName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || sIdx}`;
      return {
        id: subId,
        name: subName,
        search: (typeof sub === 'object' && sub?.search) || subName,
        tag: (typeof sub === 'object' && sub?.tag) || 'Print & Custom'
      };
    }).filter((s) => s.name);

    return {
      ...cat,
      id,
      title,
      categoryQuery: cat?.categoryQuery || title,
      items
    };
  });
};

export const subscribeToCatalogCategories = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(CATALOG_CATEGORIES_KEY);
      return stored ? normalizeCatalogCategories(JSON.parse(stored)) : DEFAULT_CATALOG_CATEGORIES;
    } catch {
      return DEFAULT_CATALOG_CATEGORIES;
    }
  };

  onUpdate(getLocal());

  const handleLocalEvt = () => onUpdate(getLocal());
  if (typeof window !== 'undefined') {
    window.addEventListener('catalog_categories_updated', handleLocalEvt);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'catalog_categories');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && Array.isArray(docSnap.data()?.categories)) {
        const list = normalizeCatalogCategories(docSnap.data().categories);
        try {
          localStorage.setItem(CATALOG_CATEGORIES_KEY, JSON.stringify(list));
        } catch { }
        onUpdate(list);
      } else {
        onUpdate(getLocal());
      }
    }, (err) => {
      console.warn('Catalog categories listener note:', err.message);
      onUpdate(getLocal());
    });
  } catch {
    onUpdate(getLocal());
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('catalog_categories_updated', handleLocalEvt);
    }
  };
};

export const saveCatalogCategoriesToFirestore = async (categoriesData) => {
  const normalized = normalizeCatalogCategories(categoriesData);
  try {
    localStorage.setItem(CATALOG_CATEGORIES_KEY, JSON.stringify(normalized));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('catalog_categories_updated'));
    }
  } catch { }

  try {
    const docRef = doc(db, 'site_settings', 'catalog_categories');
    await setDoc(docRef, {
      categories: normalized,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn('Saving catalog categories Firestore note:', err.message);
    return false;
  }
};

const normalizeCategoriesData = (cats) => {
  if (!Array.isArray(cats)) return DEFAULT_MEGAMENU_CATEGORIES;
  return cats.map((cat, cIdx) => {
    const catId = cat.id || (cat.title ? cat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : `nav_${cIdx}`);
    const items = Array.isArray(cat.items) ? cat.items.map((item, iIdx) => {
      const subId = item.id || (item.name ? item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : `sub_${cIdx}_${iIdx}`);
      return {
        ...item,
        id: subId
      };
    }) : [];
    return {
      ...cat,
      id: catId,
      items
    };
  });
};

export const subscribeToHeaderNavConfig = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(HEADER_NAV_CONFIG_KEY);
      return stored ? { ...DEFAULT_HEADER_NAV_CONFIG, ...JSON.parse(stored) } : DEFAULT_HEADER_NAV_CONFIG;
    } catch (e) {
      return DEFAULT_HEADER_NAV_CONFIG;
    }
  };

  onUpdate(getLocal());

  try {
    const docRef = doc(db, 'site_settings', 'megamenu_categories');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data()?.navConfig) {
        const merged = { ...DEFAULT_HEADER_NAV_CONFIG, ...docSnap.data().navConfig };
        try {
          localStorage.setItem(HEADER_NAV_CONFIG_KEY, JSON.stringify(merged));
        } catch (e) { }
        onUpdate(merged);
      } else {
        onUpdate(getLocal());
      }
    }, () => {
      onUpdate(getLocal());
    });
  } catch (err) {
    onUpdate(getLocal());
    return () => { };
  }
};

export const saveHeaderNavConfigToFirestore = async (navConfig) => {
  const merged = { ...DEFAULT_HEADER_NAV_CONFIG, ...(navConfig || {}) };
  try {
    localStorage.setItem(HEADER_NAV_CONFIG_KEY, JSON.stringify(merged));
    window.dispatchEvent(new Event('megamenu_categories_updated'));
  } catch (e) { }

  try {
    const docRef = doc(db, 'site_settings', 'megamenu_categories');
    await setDoc(docRef, {
      navConfig: merged,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Saving header nav config note:", err.message);
    return false;
  }
};

// ── CDR & Design Templates Collection CRUD ──
// Stored in site_settings/cdr_templates so live Firestore rules allow reliable read/write across all sessions.
const TEMPLATES_KEY = 'visualblink_cdr_templates';

const normalizeTemplateDoc = (data, idOverride) => {
  const title = data?.title || data?.name || 'Untitled CDR Template';
  const isFree = data?.isFree === true || Number(data?.price || 0) <= 0;
  const price = isFree ? 0 : Math.max(0, Number(data?.price) || 0);
  const originalPrice = Math.max(price, Number(data?.originalPrice) || price);
  const discountPercent = (!isFree && originalPrice > price)
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const images = Array.isArray(data?.images) && data.images.length > 0
    ? data.images
    : (data?.image ? [data.image] : []);

  return {
    ...data,
    id: String(idOverride || data?.id || `tpl_${Date.now()}`),
    title,
    name: title,
    slug: data?.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    category: data?.category || 'Packaging',
    isFree,
    price,
    originalPrice,
    discountPercent,
    images,
    image: images[0] || '',
    videoUrl: data?.videoUrl || '',
    cdrFileUrl: data?.cdrFileUrl || '',
    cdrFileName: data?.cdrFileName || '',
    cdrFileSize: Number(data?.cdrFileSize) || 0,
    fileType: data?.fileType || 'CDR, JPG, PDF, EPS',
    dimension: data?.dimension || 'Scalable Vector',
    fontUsed: data?.fontUsed || 'Editable Text',
    designBy: data?.designBy || 'VisualBlink Studio',
    publishedDate: data?.publishedDate || new Date().toISOString().slice(0, 10),
    downloadsCount: Number(data?.downloadsCount ?? data?.totalSales ?? 0) || 0,
    totalSales: Number(data?.totalSales ?? data?.downloadsCount ?? 0) || 0,
    description: data?.description || '',
    active: data?.active !== false,
    updatedAt: new Date().toISOString()
  };
};

const readLocalTemplates = () => {
  try {
    const stored = localStorage.getItem(TEMPLATES_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.map((item) => normalizeTemplateDoc(item)) : [];
  } catch (e) {
    return [];
  }
};

export const subscribeToTemplates = (onUpdate) => {
  onUpdate(readLocalTemplates());

  const handleLocalEvent = () => {
    onUpdate(readLocalTemplates());
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('cdr_templates_updated', handleLocalEvent);
  }

  let unsub = () => { };
  try {
    const docRef = doc(db, 'site_settings', 'cdr_templates');
    unsub = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists() && Array.isArray(docSnap.data()?.items)) {
        const list = docSnap.data().items.map((item) => normalizeTemplateDoc(item));
        try {
          localStorage.setItem(TEMPLATES_KEY, JSON.stringify(list));
        } catch (e) { }
        onUpdate(list);
      } else {
        // Never overwrite localStorage when Firestore doc hasn't been created yet
        onUpdate(readLocalTemplates());
      }
    }, (err) => {
      console.warn('Templates subscription note:', err.message);
      onUpdate(readLocalTemplates());
    });
  } catch (err) {
    onUpdate(readLocalTemplates());
  }

  return () => {
    unsub();
    if (typeof window !== 'undefined') {
      window.removeEventListener('cdr_templates_updated', handleLocalEvent);
    }
  };
};

export const saveTemplateToFirestore = async (tplData) => {
  const isNew = !tplData?.id;
  const docId = String(tplData?.id || `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const cleanDoc = normalizeTemplateDoc(tplData, docId);

  const docRef = doc(db, 'site_settings', 'cdr_templates');
  let baseList = readLocalTemplates();
  try {
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      baseList = snap.data().items.map((item) => normalizeTemplateDoc(item));
    }
  } catch (e) { }

  const nextList = isNew
    ? [cleanDoc, ...baseList.filter((item) => String(item.id) !== docId)]
    : (() => {
      const idx = baseList.findIndex((item) => String(item.id) === docId);
      if (idx >= 0) {
        const copy = [...baseList];
        copy[idx] = { ...copy[idx], ...cleanDoc };
        return copy;
      }
      return [cleanDoc, ...baseList];
    })();

  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(nextList));
    window.dispatchEvent(new Event('cdr_templates_updated'));
  } catch (e) { }

  try {
    await setDoc(docRef, {
      items: nextList,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn('Saving template Firestore note:', err.message);
  }

  return cleanDoc;
};

export const deleteTemplateFromFirestore = async (tplId) => {
  const targetId = String(tplId);
  const docRef = doc(db, 'site_settings', 'cdr_templates');
  let baseList = readLocalTemplates();
  try {
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      baseList = snap.data().items.map((item) => normalizeTemplateDoc(item));
    }
  } catch (e) { }

  const nextList = baseList.filter((item) => String(item.id) !== targetId);

  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(nextList));
    window.dispatchEvent(new Event('cdr_templates_updated'));
  } catch (e) { }

  try {
    await setDoc(docRef, {
      items: nextList,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn('Deleting template Firestore note:', err.message);
  }
};

export const incrementTemplateDownloadsInFirestore = async (tplId, currentCount = 0) => {
  const targetId = String(tplId);
  const nextCount = (Number(currentCount) || 0) + 1;
  const docRef = doc(db, 'site_settings', 'cdr_templates');
  let baseList = readLocalTemplates();
  try {
    const snap = await getDoc(docRef);
    if (snap.exists() && Array.isArray(snap.data()?.items)) {
      baseList = snap.data().items.map((item) => normalizeTemplateDoc(item));
    }
  } catch (e) { }

  const idx = baseList.findIndex((item) => String(item.id) === targetId);
  if (idx < 0) return;

  baseList[idx] = { ...baseList[idx], downloadsCount: nextCount, totalSales: nextCount };

  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(baseList));
    window.dispatchEvent(new Event('cdr_templates_updated'));
  } catch (e) { }

  try {
    await setDoc(docRef, {
      items: baseList,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn('Template count increment note:', err.message);
  }
};

export const subscribeToMegamenuCategories = (onUpdate) => {
  const getLocal = () => {
    try {
      const stored = localStorage.getItem(MEGAMENU_CATEGORIES_KEY);
      return stored ? normalizeCategoriesData(JSON.parse(stored)) : DEFAULT_MEGAMENU_CATEGORIES;
    } catch (e) {
      return DEFAULT_MEGAMENU_CATEGORIES;
    }
  };

  onUpdate(getLocal());

  try {
    const docRef = doc(db, 'site_settings', 'megamenu_categories');
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const firestoreData = docSnap.data().categories || docSnap.data();
        const dataArr = normalizeCategoriesData(Array.isArray(firestoreData) ? firestoreData : DEFAULT_MEGAMENU_CATEGORIES);
        try {
          localStorage.setItem(MEGAMENU_CATEGORIES_KEY, JSON.stringify(dataArr));
        } catch (e) { }
        onUpdate(dataArr);
      } else {
        onUpdate(getLocal());
      }
    }, (err) => {
      console.warn("Megamenu categories listener note:", err.message);
      onUpdate(getLocal());
    });
  } catch (err) {
    onUpdate(getLocal());
    return () => { };
  }
};

export const saveMegamenuCategoriesToFirestore = async (categoriesData) => {
  try {
    localStorage.setItem(MEGAMENU_CATEGORIES_KEY, JSON.stringify(categoriesData));
    window.dispatchEvent(new Event('megamenu_categories_updated'));
  } catch (e) { }

  try {
    const docRef = doc(db, 'site_settings', 'megamenu_categories');
    await setDoc(docRef, {
      categories: categoriesData,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("Saving megamenu categories note:", err.message);
    return false;
  }
};

// ── Newsletter Subscribers Storage (Marketing & Offers) ──
export const subscribeNewsletter = async (email) => {
  if (!email || !email.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  const cleanEmail = email.trim().toLowerCase();
  const docId = cleanEmail.replace(/[^a-z0-9]/g, '_');

  try {
    const subscriberRef = doc(db, 'newsletter_subscribers', docId);
    await setDoc(subscriberRef, {
      email: cleanEmail,
      status: 'active',
      subscribedAt: serverTimestamp(),
      source: 'footer_newsletter'
    }, { merge: true });
  } catch (err) {
    console.warn("Newsletter Firestore write note:", err.message);
  }

  // Persist to local cache as well for offline reliability
  try {
    const existing = JSON.parse(localStorage.getItem('newsletter_subscribers') || '[]');
    if (!existing.some(item => (typeof item === 'string' ? item : item.email) === cleanEmail)) {
      existing.push({ email: cleanEmail, subscribedAt: new Date().toISOString() });
      localStorage.setItem('newsletter_subscribers', JSON.stringify(existing));
    }
  } catch (e) { }

  return { success: true, email: cleanEmail };
};


