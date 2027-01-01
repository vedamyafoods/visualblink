import React, { useState, useEffect } from 'react';
import {
  FiArrowLeft,
  FiShoppingBag,
  FiHeart,
  FiCheckCircle,
  FiTruck,
  FiShield,
  FiUploadCloud,
  FiZap,
  FiFileText,
  FiPackage,
  FiStar,
  FiChevronDown,
  FiChevronUp,
  FiInfo,
  FiShare2,
  FiZoomIn,
  FiTrash2,
  FiCheck
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_CATALOG_OPTIONS, subscribeToHomepageTestimonials } from '../services/firebase';
import { uploadToCloudinary } from '../services/cloudinary';
import { APP_CONFIG } from '../config/appConfig';
import { ArtworkUploadModal } from '../Components/cart/ArtworkUploadModal';
import { GoogleReviewsSection } from '../Components/sections/GoogleReviewsSection';
import { DynamicStorefrontForm } from '../Components/sections/DynamicStorefrontForm';
import { ensureCustomSections } from '../utils/customSectionsHelper';
import { FiAlertTriangle } from 'react-icons/fi';

// Helper to convert camelCase keys like 'paperStock' -> 'Paper Stock'
const formatKeyToTitle = (key) => {
  const titles = {
    paperStock: 'Paper Stock & Weight',
    finishes: 'Special Finishes',
    sides: 'Print Sides',
    corners: 'Edge Cutting',
    sizeFormat: 'Card Size & Format',
    lamination: 'Lamination Finish',
    foilAccents: 'Metallic Foil Accents',
    spotUV: 'Spot UV Texture',
    bindingStyle: 'Binding Style',
    proofService: 'Proofing Service',
    packagingStyle: 'Packaging Option',
    customAreaPricing: 'Dimensions (Height × Width in sq. ft)',
  };
  if (titles[key]) return titles[key];
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase());
};

// Helper for option subtitles matching reference screenshots (e.g. Single sided -> Front only)
const getOptionSubtitle = (val, optObj) => {
  if (optObj && typeof optObj === 'object' && optObj.subtitle) return optObj.subtitle;
  if (typeof val !== 'string') return '';
  const lower = val.toLowerCase();
  if (lower.includes('single')) return 'Front only';
  if (lower.includes('double') || lower.includes('both')) return 'Front & Back';
  if (lower.includes('standard') || lower.includes('regular') || lower.includes('square')) return 'Included';
  if (lower.includes('round')) return '+₹0.3';
  if (lower.includes('gloss')) return 'Vibrant Shine';
  if (lower.includes('matt')) return 'Smooth Non-reflective';
  if (lower.includes('velvet')) return 'Soft Touch Premium';
  return '';
};

const DEFAULT_DESIGN_GUIDELINES = [
  "Submit files in CMYK. Printed colors may vary slightly from screen colors.",
  "Add 3 mm bleed on all sides. Keep text and logos at least 3–5 mm inside the trim edge.",
  "Convert fonts to curves/outlines and embed all images.",
  "For CorelDRAW files, provide a .CDR file and print-ready PDF.",
  "Use high-resolution images (300 DPI recommended).",
  "Check all text, logos, QR codes, details, and alignment. Artwork will be printed exactly as submitted.",
  "AI-generated images are not guaranteed to be error-free. Please review and approve the artwork before printing.",
  "Printing and cutting may have slight color or alignment variations."
];

export function ProductDetailPage({ product, onBack, onNavigateCart, allProducts = [], onSelectProduct }) {
  const { addToCart, toggleWishlist, isInWishlist } = useAuth();
  const isSocialService = Boolean(product?.isSocialService);

  const guidelinesList = (Array.isArray(product.designGuidelines) && product.designGuidelines.length > 0)
    ? product.designGuidelines
    : DEFAULT_DESIGN_GUIDELINES;

  const imagesList = product.images && product.images.length > 0
    ? product.images
    : (product.image ? [product.image] : []);

  const [selectedImage, setSelectedImage] = useState(
    imagesList.length > 0 ? imagesList[0] : null
  );

  useEffect(() => {
    if (imagesList.length > 0) {
      setSelectedImage(imagesList[0]);
    }
  }, [product]);

  const [testimonials, setTestimonials] = useState([]);
  useEffect(() => {
    const unsub = subscribeToHomepageTestimonials((data) => {
      setTestimonials(data || []);
    });
    return () => unsub();
  }, []);

  const totalReviews = testimonials.length;
  const avgRating = totalReviews > 0 ? (testimonials.reduce((sum, t) => sum + (t.rating || 5), 0) / totalReviews).toFixed(1) : '5.0';



  // Resolve Minimum Allowed Quantity (Lock) & Default Order Quantity dynamically from product config
  const resolveMinOrderQuantity = (prod) => {
    const raw = prod?.minOrderQty ?? prod?.defaultOrderQuantity ?? prod?.tieredPricing?.[0]?.tierMin;
    const parsed = parseInt(raw, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
  };

  const minOrderQty = resolveMinOrderQuantity(product);
  const allowCustomQty = product?.allowCustomQuantity !== false;
  const customQtyStep = Math.max(1, parseInt(product?.customQuantityStep, 10) || 1);
  const capAtNextTier = product?.capAtNextTier !== false;

  const resolveDefaultOrderQuantity = (prod) => {
    const raw = prod?.defaultOrderQuantity ?? prod?.minOrderQty ?? prod?.tieredPricing?.[0]?.tierMin;
    const parsed = parseInt(raw, 10);
    const safe = Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
    return Math.max(minOrderQty, safe);
  };

  const defaultOrderQty = resolveDefaultOrderQuantity(product);

  const validTiers = React.useMemo(() => {
    if (!Array.isArray(product?.tieredPricing)) return [];
    return product.tieredPricing
      .filter((t) => Number(t?.tierMin) > 0 && Number(t?.pricePerUnit) >= 0)
      .sort((a, b) => Number(a.tierMin) - Number(b.tierMin));
  }, [product?.tieredPricing]);

  const [isCustomQty, setIsCustomQty] = useState(() =>
    allowCustomQty && validTiers.length > 0 ? !validTiers.some((t) => Number(t.tierMin) === defaultOrderQty) : false
  );
  const [customQtyInput, setCustomQtyInput] = useState(String(defaultOrderQty));
  const [quantity, setQuantity] = useState(defaultOrderQty);

  // Sync quantity whenever product or its saved default/min qty changes
  useEffect(() => {
    setQuantity(defaultOrderQty);
    setCustomQtyInput(String(defaultOrderQty));
    setIsCustomQty(allowCustomQty && validTiers.length > 0 ? !validTiers.some((t) => Number(t.tierMin) === defaultOrderQty) : false);
  }, [product?.id, defaultOrderQty, validTiers, allowCustomQty]);

  // Reset uploaded design files & notes only when switching to a different product
  useEffect(() => {
    setUploadedFrontFile(null);
    setUploadedBackFile(null);
    setFrontUploadProgress(0);
    setBackUploadProgress(0);
    setFrontUploadError('');
    setBackUploadError('');
    setDesignNotes('');
    setDesignGuidelinesConfirmed(false);
    setShowGuidelinesConfirmError(false);
    setAddedSuccess(false);
  }, [product?.id]);

  // Design Notes & Artwork Upload state
  const [designNotes, setDesignNotes] = useState('');
  const [uploadedFrontFile, setUploadedFrontFile] = useState(null);
  const [uploadedBackFile, setUploadedBackFile] = useState(null);
  const [uploadingFront, setUploadingFront] = useState(false);
  const [frontUploadProgress, setFrontUploadProgress] = useState(0);
  const [frontUploadError, setFrontUploadError] = useState('');
  const [uploadingBack, setUploadingBack] = useState(false);
  const [backUploadProgress, setBackUploadProgress] = useState(0);
  const [backUploadError, setBackUploadError] = useState('');
  const [designGuidelinesConfirmed, setDesignGuidelinesConfirmed] = useState(false);
  const [showGuidelinesConfirmError, setShowGuidelinesConfirmError] = useState(false);

  const handleArtworkFileSelect = async (file, side = 'front') => {
    if (!file) return;
    const isFront = side === 'front';
    const setUploading = isFront ? setUploadingFront : setUploadingBack;
    const setProgress = isFront ? setFrontUploadProgress : setBackUploadProgress;
    const setError = isFront ? setFrontUploadError : setBackUploadError;
    const setFileState = isFront ? setUploadedFrontFile : setUploadedBackFile;

    setError('');
    const ext = (file.name || '').split('.').pop().toLowerCase();
    if (!APP_CONFIG.ALLOWED_ARTWORK_EXTENSIONS.includes(ext)) {
      setError(`Unsupported format (.${ext}). Allowed: ${APP_CONFIG.ALLOWED_ARTWORK_EXTENSIONS.map(e => e.toUpperCase()).join(', ')}`);
      return;
    }

    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > APP_CONFIG.MAX_ARTWORK_FILE_SIZE_MB) {
      setError(`File is ${sizeMB.toFixed(1)} MB. Max allowed size is ${APP_CONFIG.MAX_ARTWORK_FILE_SIZE_MB} MB.`);
      return;
    }

    setUploading(true);
    setProgress(2);

    try {
      const folderPath = `customer_artworks/${Date.now()}`;
      const res = await uploadToCloudinary(file, folderPath, (pct) => {
        setProgress(pct);
      });

      if (res && res.success && res.secureUrl) {
        setFileState({
          side,
          fileName: res.fileName || file.name,
          originalFileName: file.name,
          fileType: res.fileType || file.type || ext,
          fileSize: res.fileSize || file.size,
          format: res.format || ext,
          secureUrl: res.secureUrl,
          url: res.url || res.secureUrl,
          publicId: res.publicId,
          cloudinaryResourceType: res.cloudinaryResourceType,
          uploadedAt: res.uploadedAt,
          isLargeFile: res.isLargeFile || file.size > (APP_CONFIG.LARGE_FILE_THRESHOLD_MB * 1024 * 1024),
          expiresAt: res.expiresAt || null
        });
      } else {
        setError(res?.error || 'Upload failed. Please try again.');
      }
    } catch (err) {
      setError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  // Accordion Tabs Toggle
  const [openAccordion, setOpenAccordion] = useState('description');

  // Custom Height & Width Area Calculation States (ft)
  const [customHeight, setCustomHeight] = useState('2');
  const [customWidth, setCustomWidth] = useState('3');

  const parsedH = parseFloat(customHeight) || 0;
  const parsedW = parseFloat(customWidth) || 0;
  const calculatedAreaSqCm = Math.round(parsedH * parsedW * 100) / 100;

  // Effective variants merging product.variants with catalog defaults
  const effectiveVariants = React.useMemo(() => {
    const rawVariants = product.variants || {};
    const merged = { ...rawVariants };
    if (merged.customAreaPricing === undefined) {
      merged.customAreaPricing = DEFAULT_CATALOG_OPTIONS.customAreaPricing;
    }
    return merged;
  }, [product.variants]);

  // Active custom area tier matching
  const getMatchedAreaTier = () => {
    const areaTiers = effectiveVariants.customAreaPricing || [];
    if (!areaTiers || areaTiers.length === 0 || calculatedAreaSqCm <= 0) return null;
    const sorted = [...areaTiers].sort((a, b) => (a.maxArea || 0) - (b.maxArea || 0));
    const matched = sorted.find(t => calculatedAreaSqCm <= (t.maxArea || Infinity));
    return matched || sorted[sorted.length - 1];
  };

  const matchedAreaTier = getMatchedAreaTier();

  // Parse available variants dynamically from effectiveVariants
  const availableVariantEntries = Object.entries(effectiveVariants).filter(
    ([_, options]) => Array.isArray(options) && options.length > 0
  );

  // Initialize selected option values for each available variant category
  const [selectedVariants, setSelectedVariants] = useState(() => {
    const initial = {};
    Object.entries(effectiveVariants).forEach(([key, options]) => {
      if (Array.isArray(options) && options.length > 0) {
        const first = options[0];
        initial[key] = typeof first === 'string' ? first : first.name;
      }
    });
    return initial;
  });

  useEffect(() => {
    const initial = {};
    Object.entries(effectiveVariants).forEach(([key, options]) => {
      if (Array.isArray(options) && options.length > 0) {
        const first = options[0];
        initial[key] = typeof first === 'string' ? first : first.name;
      }
    });
    setSelectedVariants(initial);
  }, [effectiveVariants]);

  const [addedSuccess, setAddedSuccess] = useState(false);
  const [isArtworkModalOpen, setIsArtworkModalOpen] = useState(false);
  const [isBuyNowFlow, setIsBuyNowFlow] = useState(false);

  // Engine States
  const [ncrCopyType, setNcrCopyType] = useState('Duplicate');
  const [ncrCopy1Color, setNcrCopy1Color] = useState('Pink');
  const [ncrCopy2Color, setNcrCopy2Color] = useState('Yellow');
  const [ncrSetsPerBook, setNcrSetsPerBook] = useState('50 Sets');
  const [ncrSerialNoToggle, setNcrSerialNoToggle] = useState(true);
  const [ncrStartSerialNo, setNcrStartSerialNo] = useState('1001');

  const [spotUvMaskFile, setSpotUvMaskFile] = useState(null);
  const [foilArtworkFile, setFoilArtworkFile] = useState(null);
  const [stickerWhiteInk, setStickerWhiteInk] = useState('With White Ink');
  const [brochureFold, setBrochureFold] = useState('Tri Fold');

  const isNcrEngine = !isSocialService && (product.enableNcrEngine || (product.category && product.category.toLowerCase().includes('bill')) || (product.category && product.category.toLowerCase().includes('book')));
  const isVisitingCardEngine = !isSocialService && (product.enableVisitingCardEngine || (product.category && product.category.toLowerCase().includes('card')));
  const isBrochureEngine = !isSocialService && (product.enableBrochureEngine || (product.category && product.category.toLowerCase().includes('brochure')));
  const isStickerEngine = !isSocialService && (product.enableStickerEngine || (product.category && product.category.toLowerCase().includes('sticker')));

  const isSaved = isInWishlist(product.id);

  // Effective Custom Sections for product (uses helper for legacy product fallback)
  const effectiveCustomSections = React.useMemo(() => {
    return ensureCustomSections(product);
  }, [product]);

  const [dynamicValues, setDynamicValues] = useState({});

  useEffect(() => {
    const initial = {};
    effectiveCustomSections.forEach(sec => {
      if (sec.enabled !== false && sec.fields) {
        sec.fields.forEach(field => {
          const fId = field.id;
          if (field.type === 'checkbox') {
            initial[fId] = Array.isArray(field.defaultValue) ? field.defaultValue : [];
          } else if (field.options && field.options.length > 0) {
            const firstOpt = field.options[0];
            initial[fId] = firstOpt.value || firstOpt.label || firstOpt;
          } else {
            initial[fId] = field.defaultValue || '';
          }
        });
      }
    });
    setDynamicValues(initial);
  }, [effectiveCustomSections]);

  const handleDynamicValueChange = (fieldId, newValue) => {
    setDynamicValues(prev => ({
      ...prev,
      [fieldId]: newValue
    }));
  };

  // Active tier lookup (matches highest tierMin <= selected quantity)
  const getActiveTier = () => {
    if (product?.enableTieredPricing === false || validTiers.length === 0) return null;
    const sortedDesc = [...validTiers].sort((a, b) => Number(b.tierMin) - Number(a.tierMin));
    const matched = sortedDesc.find((t) => quantity >= Number(t.tierMin));
    if (matched) return matched;
    // If selected qty is below lowest tier and no explicit basePrice is set, fall back to lowest tier
    const explicitBase = product?.basePrice ?? product?.price;
    if (explicitBase === undefined || explicitBase === null || explicitBase === '') {
      return sortedDesc[sortedDesc.length - 1];
    }
    return null;
  };

  const activeTier = getActiveTier();

  const hasDynamicFields = effectiveCustomSections.some(sec => sec.enabled !== false && sec.fields && sec.fields.length > 0);

  // Price Calculation including dynamic fields, custom area, min qty lock & next-tier cap
  const calculateUnitAndTotal = () => {
    const parsedRaw = parseInt(quantity, 10);
    const validQty = Math.max(minOrderQty, Number.isInteger(parsedRaw) && parsedRaw >= 1 ? parsedRaw : defaultOrderQty);
    const rawBasePrice = Math.max(0, Number(product.basePrice ?? product.price ?? 0) || 0);
    const baseUnitPrice = activeTier
      ? Math.max(0, Number(activeTier.pricePerUnit ?? 0) || 0)
      : rawBasePrice;

    let totalModifiers = 0;

    if (hasDynamicFields) {
      // Sum modifiers from dynamic form fields
      effectiveCustomSections.forEach(sec => {
        if (sec.enabled !== false && sec.fields) {
          sec.fields.forEach(field => {
            const fId = field.id;
            const userVal = dynamicValues[fId];
            if (['dropdown', 'radio', 'orientation'].includes(field.type) && field.options) {
              const match = field.options.find(o => (o.value || o.label || o) === userVal);
              if (match && match.priceModifier) {
                totalModifiers += Number(match.priceModifier) || 0;
              }
            } else if (field.type === 'checkbox' && Array.isArray(userVal) && field.options) {
              userVal.forEach(val => {
                const match = field.options.find(o => (o.value || o.label || o) === val);
                if (match && match.priceModifier) {
                  totalModifiers += Number(match.priceModifier) || 0;
                }
              });
            }
          });
        }
      });
    } else {
      // Legacy variants sum fallback if no dynamic modifiers are configured
      Object.entries(effectiveVariants).forEach(([key, options]) => {
        if (key === 'customAreaPricing') return;
        if (Array.isArray(options) && options.length > 0) {
          const selectedVal = selectedVariants[key];
          const match = options.find(
            (opt) => (typeof opt === 'string' ? opt : opt.name) === selectedVal
          );
          if (match && typeof match === 'object' && match.priceModifier) {
            totalModifiers += Number(match.priceModifier) || 0;
          }
        }
      });
    }

    if (matchedAreaTier && calculatedAreaSqCm > 0) {
      const areaPriceVal = Number(matchedAreaTier.priceModifier !== undefined ? matchedAreaTier.priceModifier : (matchedAreaTier.price || 0)) || 0;
      totalModifiers += areaPriceVal;
    }

    const rawNetUnit = Math.max(0, Math.round((baseUnitPrice + totalModifiers) * 100) / 100);
    const rawTotal = Math.max(0, Math.round(rawNetUnit * validQty * 100) / 100);

    // Smart Next-Tier Price Cap: prevents lower custom qty (e.g. 499 pcs) from costing more than higher tier (e.g. 500 pcs)
    let total = rawTotal;
    let netUnit = rawNetUnit;
    let tierCapUpgrade = null;

    if (capAtNextTier && product?.enableTieredPricing !== false && validTiers.length > 0) {
      const nextHigherTier = validTiers.find((t) => Number(t.tierMin) > validQty);
      if (nextHigherTier) {
        const nextTierBase = Math.max(0, Number(nextHigherTier.pricePerUnit ?? 0) || 0);
        const nextTierUnit = Math.max(0, Math.round((nextTierBase + totalModifiers) * 100) / 100);
        const nextTierMinTotal = Math.max(0, Math.round(nextTierUnit * Number(nextHigherTier.tierMin) * 100) / 100);

        if (rawTotal > nextTierMinTotal) {
          total = nextTierMinTotal;
          netUnit = Math.round((total / validQty) * 100) / 100;
          tierCapUpgrade = {
            targetQty: Number(nextHigherTier.tierMin),
            targetTotal: nextTierMinTotal,
            originalTotal: rawTotal
          };
        }
      }
    }

    return { validQty, baseUnitPrice, netUnit, total, tierCapUpgrade };
  };

  const { validQty, baseUnitPrice: resolvedBaseUnitPrice, netUnit: unitPrice, total: totalPrice, tierCapUpgrade } = calculateUnitAndTotal();
  const pUnit = product.unit || 'pcs';
  const unitSingular = pUnit === 'pcs' ? 'pc' : pUnit.replace(/s$/, '');

  const handleOptionChange = (key, optionName) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [key]: optionName,
    }));
  };

  const dynamicOptionsSummaryForUI = {};
  effectiveCustomSections.forEach(sec => {
    if (sec.enabled !== false && sec.fields) {
      sec.fields.forEach(field => {
        const val = dynamicValues[field.id];
        if (val !== undefined && val !== '') {
          dynamicOptionsSummaryForUI[field.label] = Array.isArray(val) ? val.join(', ') : val;
        }
      });
    }
  });

  const displayOptions = hasDynamicFields ? dynamicOptionsSummaryForUI : selectedVariants;

  // Detailed Order Summary breakdown with price modifiers per unit
  const orderSummaryItems = React.useMemo(() => {
    const items = [];
    const currentBasePrice = resolvedBaseUnitPrice;

    // 1. Base Unit Price
    items.push({
      label: activeTier ? `Base Price (${activeTier.tierMin}+ ${pUnit} Tier)` : 'Base Unit Price',
      value: `₹${currentBasePrice.toFixed(2)}/${unitSingular}`,
      priceModifier: 0,
      isBase: true
    });

    if (hasDynamicFields) {
      effectiveCustomSections.forEach(sec => {
        if (sec.enabled !== false && sec.fields) {
          sec.fields.forEach(field => {
            const val = dynamicValues[field.id];
            if (val !== undefined && val !== '') {
              let modifier = 0;
              if (['dropdown', 'radio', 'orientation'].includes(field.type) && field.options) {
                const match = field.options.find(o => (o.value || o.label || o) === val);
                if (match && match.priceModifier) {
                  modifier = Number(match.priceModifier) || 0;
                }
              } else if (field.type === 'checkbox' && Array.isArray(val) && field.options) {
                val.forEach(v => {
                  const match = field.options.find(o => (o.value || o.label || o) === v);
                  if (match && match.priceModifier) {
                    modifier += Number(match.priceModifier) || 0;
                  }
                });
              }

              items.push({
                label: field.label || field.id,
                value: Array.isArray(val) ? val.join(', ') : String(val),
                priceModifier: modifier
              });
            }
          });
        }
      });
    } else {
      Object.entries(effectiveVariants).forEach(([key, options]) => {
        if (key === 'customAreaPricing') return;
        if (Array.isArray(options) && options.length > 0) {
          const selectedVal = selectedVariants[key];
          const match = options.find(
            (opt) => (typeof opt === 'string' ? opt : opt.name) === selectedVal
          );
          const modifier = (match && typeof match === 'object' && match.priceModifier) ? Number(match.priceModifier) || 0 : 0;
          items.push({
            label: formatKeyToTitle(key),
            value: selectedVal,
            priceModifier: modifier
          });
        }
      });
    }

    if (matchedAreaTier && calculatedAreaSqCm > 0) {
      const areaPriceVal = Number(matchedAreaTier.priceModifier !== undefined ? matchedAreaTier.priceModifier : (matchedAreaTier.price || 0)) || 0;
      items.push({
        label: 'Dimensions',
        value: `${customHeight} ft × ${customWidth} ft (${calculatedAreaSqCm} sq. ft)`,
        priceModifier: areaPriceVal
      });
    }

    return items;
  }, [hasDynamicFields, effectiveCustomSections, dynamicValues, effectiveVariants, selectedVariants, matchedAreaTier, calculatedAreaSqCm, customHeight, customWidth, activeTier, resolvedBaseUnitPrice, pUnit, unitSingular]);


  const handleAddToCart = () => {
    const typedQty = parseInt(customQtyInput, 10);
    if (minOrderQty > 1 && (!Number.isInteger(typedQty) || typedQty < minOrderQty) && quantity < minOrderQty) {
      setCustomQtyInput(String(minOrderQty));
      setQuantity(minOrderQty);
      alert(`Minimum order quantity for this product is ${minOrderQty} ${pUnit}.`);
      return;
    }

    if (uploadingFront || uploadingBack) {
      alert("Please wait for your design file upload to finish before adding to cart.");
      return;
    }

    // Validate design upload is required for physical printing items (optional for Social Media services)
    if (!isSocialService && (!uploadedFrontFile || !uploadedFrontFile.secureUrl)) {
      alert("Please upload your design before proceeding to checkout. It is a required step.");
      return;
    }

    if (!designGuidelinesConfirmed) {
      setShowGuidelinesConfirmError(true);
      const confirmEl = document.getElementById('design-guidelines-confirm-box');
      if (confirmEl) {
        confirmEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Use already calculated summary
    const dynamicOptionsSummary = dynamicOptionsSummaryForUI;
    const currentBasePrice = resolvedBaseUnitPrice;

    const serviceBreakdown = (orderSummaryItems || []).map(item => ({
      label: item.label,
      value: item.value,
      rate: item.isBase ? currentBasePrice : (item.priceModifier || 0),
      amount: item.isBase
        ? Math.round(currentBasePrice * validQty * 100) / 100
        : Math.round((item.priceModifier || 0) * validQty * 100) / 100
    }));

    const uploadedArtworkList = [
      ...(uploadedFrontFile ? [uploadedFrontFile] : []),
      ...(uploadedBackFile ? [uploadedBackFile] : [])
    ];

    addToCart({
      id: product.id,
      name: product.title || product.name,
      qty: validQty,
      selectedOptions: { ...selectedVariants, ...dynamicOptionsSummary },
      dynamicFormValues: dynamicValues,
      serviceBreakdown,
      paper: selectedVariants.paperStock || '',
      finish: selectedVariants.finishes || '',
      sides: selectedVariants.sides || '',
      corners: selectedVariants.corners || '',
      customHeight: parsedH > 0 ? parsedH : null,
      customWidth: parsedW > 0 ? parsedW : null,
      calculatedArea: calculatedAreaSqCm > 0 ? calculatedAreaSqCm : null,
      unitPrice: unitPrice,
      totalPrice: totalPrice,
      image: selectedImage || (imagesList.length > 0 ? imagesList[0] : null),
      artworkFiles: uploadedArtworkList,
      artworkNotes: designNotes || '',
      designConfirmed: true,
      designConfirmedAt: new Date().toISOString()
    });

    setAddedSuccess(true);
    // Remove auto-close timeout so the sticky bar remains until they click it, or just keep a longer timeout.
    setTimeout(() => setAddedSuccess(false), 5000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    if (onNavigateCart) onNavigateCart();
  };

  const handleConfirmArtworkUpload = ({ artworkFiles, artworkNotes }) => {
    const currentBasePrice = resolvedBaseUnitPrice;
    const serviceBreakdown = (orderSummaryItems || []).map(item => ({
      label: item.label,
      value: item.value,
      rate: item.isBase ? currentBasePrice : (item.priceModifier || 0),
      amount: item.isBase
        ? Math.round(currentBasePrice * validQty * 100) / 100
        : Math.round((item.priceModifier || 0) * validQty * 100) / 100
    }));

    addToCart({
      id: product.id,
      name: product.title || product.name,
      qty: validQty,
      selectedOptions: selectedVariants,
      serviceBreakdown,
      paper: selectedVariants.paperStock || '',
      finish: selectedVariants.finishes || '',
      sides: selectedVariants.sides || '',
      unitPrice: unitPrice,
      totalPrice: totalPrice,
      image: selectedImage || (imagesList.length > 0 ? imagesList[0] : null),
      artworkFiles: artworkFiles || [],
      artworkNotes: artworkNotes || designNotes || ''
    });

    setAddedSuccess(true);
    setTimeout(() => setAddedSuccess(false), 2000);

    if (isBuyNowFlow && onNavigateCart) {
      onNavigateCart();
    }
  };

  // Determine starting price reference safely
  const lowestQty = validTiers.length > 0 ? validTiers[0].tierMin : defaultOrderQty;
  const lowestPrice = validTiers.length > 0
    ? Math.round(validTiers[0].tierMin * Number(validTiers[0].pricePerUnit || 0) * 100) / 100
    : Math.round(defaultOrderQty * Math.max(0, Number(product.basePrice ?? product.price ?? 0)) * 100) / 100;

  // Resolve related products from explicit product.relatedProductIds OR fallback to same category products
  const getRelatedProducts = () => {
    if (!allProducts || allProducts.length === 0) return [];
    if (product.relatedProductIds && Array.isArray(product.relatedProductIds) && product.relatedProductIds.length > 0) {
      const explicitMatches = allProducts.filter(p => product.relatedProductIds.includes(p.id) && p.id !== product.id);
      if (explicitMatches.length > 0) return explicitMatches;
    }
    return allProducts.filter(p => (p.category === product.category) && p.id !== product.id).slice(0, 4);
  };

  const relatedProductsList = getRelatedProducts();

  return (
    <div className="bg-white font-sans min-h-screen text-slate-900 pb-20 w-full overflow-x-clip">

      {/* Top Breadcrumb Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 py-3.5 relative z-20 bg-white">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-[13.5px] font-bold text-slate-700 hover:text-[#025afc] transition cursor-pointer bg-transparent border-none"
          >
            <FiArrowLeft className="w-4 h-4 text-[#025afc]" /> Back to Products
          </button>

          <div className="flex items-center gap-2 text-[13px] text-slate-500 font-medium">
            <span>Home</span>
            <span>/</span>
            <span className="text-[#025afc] font-bold">{product.category}</span>
            <span className="hidden sm:inline">/</span>
            <span className="text-slate-900 font-bold truncate max-w-[200px] hidden sm:inline">{product.title}</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* LEFT COLUMN: PRODUCT IMAGES & GALLERY (5 cols) - Sticky ONLY on desktop (lg:), scrolls normally on mobile */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 lg:self-start space-y-3.5">

            {/* Stage Image Container */}
            <div className="relative bg-[#F2F4F7] rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs aspect-[4/3] sm:aspect-square lg:h-[550px] w-full flex items-center justify-center group">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.title}
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              ) : (
                <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                  <FiPackage className="w-16 h-16 text-slate-300 mb-2" />
                  <span className="text-[13px] font-bold">No Image Uploaded</span>
                </div>
              )}

              {/* Top Right Share Button */}
              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: product.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Product link copied to clipboard!');
                  }
                }}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center text-slate-600 hover:text-slate-900 border-none cursor-pointer transition hover:scale-105"
                title="Share product"
              >
                <FiShare2 className="w-4 h-4" />
              </button>

              {/* Bottom Right Hover to Zoom Badge */}
              <div className="absolute bottom-3.5 right-3.5 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
                <FiZoomIn className="w-3.5 h-3.5 text-white" />
                <span>Hover to zoom</span>
              </div>
            </div>

            {/* Thumbnail Carousel Row */}
            {imagesList.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto py-1 px-0.5 custom-scrollbar">
                {imagesList.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${selectedImage === img
                      ? 'border-[#025afc] ring-2 ring-[#025afc]/20'
                      : 'border-slate-200 opacity-80 hover:opacity-100'
                      }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Badges Strip below image */}
            <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[12px] font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <FiStar className="w-4 h-4 text-amber-500 fill-amber-400" /> 4.9/5 Rating
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1.5">
                <FiShield className="w-4 h-4 text-blue-600" /> Premium Quality
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1.5">
                <FiTruck className="w-4 h-4 text-emerald-600" /> Fast Dispatch
              </span>
            </div>

          </div>

          {/* RIGHT COLUMN: PRODUCT CONFIGURATION & ORDER SUMMARY (7 cols) */}
          <div className="lg:col-span-6 space-y-5">

            {/* Government Auth Warning Banner (printing items only) */}
            {!isSocialService && (
              <div className="bg-[#FFFDF4] border border-amber-200 rounded-xl p-3.5 sm:p-4 flex items-start gap-3 shadow-2xs">
                <div className="bg-amber-100 p-2 rounded-full shrink-0">
                  <FiAlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <p className="text-slate-700 text-[13px] sm:text-sm font-medium leading-relaxed m-0">
                  We do not print <strong className="font-bold">{product.title || product.category || 'this item'}</strong> for government-related works without proper authorization. If you place an order, you must provide an authorization letter from a higher authority. Failure to submit documentation will result in the cancellation of your order.
                </p>
              </div>
            )}

            {/* Header Information */}
            <div className="space-y-2">
              {/* Category Pill Tag */}
              <div>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#025afc] bg-[#eff6ff] border border-[#025afc]/30 inline-block">
                  {product.category || 'PRINTING'}
                </span>
              </div>

              {/* Main Title */}
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                {product.title}
              </h1>

              {/* Rating Row */}
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <FiStar key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-slate-900">{avgRating}</span>
                <span className="text-slate-500 font-medium">({totalReviews} reviews)</span>
              </div>

              {/* Dynamic Auto-Calculated Price Sub-Header */}
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 pt-1">
                <span className="text-2xl sm:text-3xl font-bold text-[#025afc]">
                  ₹{totalPrice.toFixed(2)}
                </span>
                {isSocialService && Number(product.originalPrice) > Number(unitPrice) && (
                  <span className="text-base font-bold text-slate-400 line-through">
                    ₹{(Number(product.originalPrice) * validQty).toFixed(2)}
                  </span>
                )}
                {isSocialService && Number(product.discountSavings) > 0 && Number(product.discountValue) > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">
                    Save {product.discountType === 'flat' ? `₹${product.discountValue}` : `${product.discountValue}%`}
                  </span>
                )}
                <span className="text-sm font-semibold text-slate-600">
                  for {validQty.toLocaleString()} {pUnit}
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  (₹{unitPrice.toFixed(2)}/{unitSingular})
                </span>
              </div>

              {/* Social Media / Digital Service Highlights */}
              {isSocialService && (
                <div className="pt-3 space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(product.platform || (Array.isArray(product.platforms) && product.platforms.length > 0)) && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Platforms</span>
                        <span className="text-xs font-bold text-slate-800 block truncate">
                          {Array.isArray(product.platforms) && product.platforms.length > 0 ? product.platforms.join(', ') : product.platform}
                        </span>
                      </div>
                    )}
                    {product.designType && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Service Type</span>
                        <span className="text-xs font-bold text-slate-800 block truncate">{product.designType}</span>
                      </div>
                    )}
                    {product.deliveryTime && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Turnaround</span>
                        <span className="text-xs font-bold text-slate-800 block truncate">{product.deliveryTime}</span>
                      </div>
                    )}
                    {product.revisions && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Revisions</span>
                        <span className="text-xs font-bold text-slate-800 block truncate">{product.revisions}</span>
                      </div>
                    )}
                  </div>
                  {(product.summary || product.deliverables) && (
                    <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3 space-y-1">
                      {product.summary && (
                        <p className="text-xs font-semibold text-slate-700 m-0">{product.summary}</p>
                      )}
                      {product.deliverables && (
                        <p className="text-[11.5px] font-bold text-[#025afc] m-0">
                          Deliverables: <span className="text-slate-700 font-semibold">{product.deliverables}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* DYNAMIC STOREFRONT FORM RENDERER */}
            <div className="space-y-5 pt-4 border-t border-slate-200/80">
              <DynamicStorefrontForm
                customSections={effectiveCustomSections}
                formValues={dynamicValues}
                onValueChange={handleDynamicValueChange}
              />

              {/* Custom Area Height & Width Pricing Section if enabled */}
              {product.enableCustomArea && (
                <div className="space-y-3 bg-[#FAFBFD] p-4.5 rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[14px] text-slate-900">Area Dimensions (Sq.Ft):</label>
                    {calculatedAreaSqCm > 0 && matchedAreaTier && (
                      <span className="text-[12px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-0.5 rounded-full">
                        Matched Tier: {matchedAreaTier.name || `Up to ${matchedAreaTier.maxArea} sq.ft`} (+₹{matchedAreaTier.priceModifier || matchedAreaTier.price || 0})
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1.5">Height (ft):</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(e.target.value)}
                        className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 font-semibold text-[14px] text-slate-900 focus:outline-none focus:border-[#025afc]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-bold text-slate-600 mb-1.5">Width (ft):</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(e.target.value)}
                        className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 font-semibold text-[14px] text-slate-900 focus:outline-none focus:border-[#025afc]"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-[13px] font-bold text-slate-700">
                    <span>Calculated Area:</span>
                    <span className="text-sm font-bold text-[#025afc]">
                      {calculatedAreaSqCm > 0 ? `${customHeight}ft × ${customWidth}ft = ${calculatedAreaSqCm} sq.ft` : 'Enter dimensions'}
                    </span>
                  </div>
                </div>
              )}

              {/* QUANTITY SELECTOR (Dynamic from Admin Config; no hardcoded 100 pcs / ₹5 fallback card) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="productQtyInput" className="font-bold text-[13.5px] text-slate-800 block">
                    Quantity ({pUnit})
                  </label>
                  {activeTier ? (
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Tier Rate: ₹{Number(activeTier.pricePerUnit).toFixed(2)}/{unitSingular}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                      Rate: ₹{unitPrice.toFixed(2)}/{unitSingular}
                    </span>
                  )}
                </div>

                {validTiers.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {validTiers.map((t, idx) => {
                        const tierQty = Number(t.tierMin);
                        const tierRate = Number(t.pricePerUnit || 0);
                        const isSelected = !isCustomQty && validQty === tierQty;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setIsCustomQty(false);
                              setQuantity(tierQty);
                              setCustomQtyInput(String(tierQty));
                            }}
                            className={`min-h-[58px] px-3 py-2.5 rounded-xl text-center border-2 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${isSelected
                              ? 'bg-[#eff6ff] border-[#025afc] text-[#025afc] shadow-2xs'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                              }`}
                          >
                            <span className="font-bold text-[14px]">{tierQty.toLocaleString()} {pUnit}</span>
                            <span className={`text-[11.5px] font-semibold ${isSelected ? 'text-[#025afc]' : 'text-slate-500'}`}>
                              ₹{tierRate.toFixed(2)}/{unitSingular}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Quantity Option Toggle (Respects Admin Allow Custom Quantity setting) */}
                    {allowCustomQty && (
                      <div className="pt-0.5 space-y-2.5">
                        <button
                          type="button"
                          onClick={() => setIsCustomQty(!isCustomQty)}
                          className="text-[12.5px] font-bold text-[#025afc] hover:underline bg-transparent border-none cursor-pointer p-0"
                        >
                          {isCustomQty ? '← Select Preset Quantity Cards' : '+ Enter Custom Quantity'}
                        </button>

                        {isCustomQty && (
                          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <label htmlFor="customQtyField" className="font-bold text-[13px] text-slate-700 shrink-0 block">
                                Custom Quantity ({pUnit}):
                              </label>
                              {minOrderQty > 1 && (
                                <span className="text-[11px] font-semibold text-amber-700">
                                  Min order: {minOrderQty} {pUnit}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={validQty <= minOrderQty}
                                onClick={() => {
                                  const next = Math.max(minOrderQty, validQty - customQtyStep);
                                  setCustomQtyInput(String(next));
                                  setQuantity(next);
                                }}
                                className="w-10 h-10 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold hover:border-[#025afc] disabled:opacity-40 cursor-pointer flex items-center justify-center"
                              >
                                -
                              </button>
                              <input
                                id="customQtyField"
                                type="number"
                                min={minOrderQty}
                                step={customQtyStep}
                                value={customQtyInput}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  setCustomQtyInput(raw);
                                  const parsed = parseInt(raw, 10);
                                  if (Number.isInteger(parsed) && parsed >= minOrderQty) {
                                    setQuantity(parsed);
                                  }
                                }}
                                onBlur={() => {
                                  const parsed = parseInt(customQtyInput, 10);
                                  const safe = Number.isInteger(parsed) && parsed >= minOrderQty ? parsed : minOrderQty;
                                  setCustomQtyInput(String(safe));
                                  setQuantity(safe);
                                }}
                                className="w-28 min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-sm text-center text-slate-900 focus:outline-none focus:border-[#025afc]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const next = validQty + customQtyStep;
                                  setCustomQtyInput(String(next));
                                  setQuantity(next);
                                }}
                                className="w-10 h-10 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold hover:border-[#025afc] cursor-pointer flex items-center justify-center"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Smart Next-Tier Cap / Upgrade Hint */}
                    {tierCapUpgrade && (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-emerald-900">
                          Price capped at ₹{tierCapUpgrade.targetTotal.toFixed(2)} — ordering{' '}
                          <strong>{tierCapUpgrade.targetQty} {pUnit}</strong> costs the exact same!
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomQty(false);
                            setQuantity(tierCapUpgrade.targetQty);
                            setCustomQtyInput(String(tierCapUpgrade.targetQty));
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11.5px] border-none cursor-pointer shrink-0"
                        >
                          Switch to {tierCapUpgrade.targetQty} {pUnit}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  /* Direct Admin-Configured Quantity Input (Enforces minOrderQty lock) */
                  <div className="p-3.5 bg-slate-50/80 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={validQty <= minOrderQty}
                          onClick={() => {
                            const next = Math.max(minOrderQty, validQty - customQtyStep);
                            setCustomQtyInput(String(next));
                            setQuantity(next);
                          }}
                          aria-label="Decrease quantity"
                          className="w-10 h-10 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold hover:border-[#025afc] hover:text-[#025afc] disabled:opacity-40 transition cursor-pointer flex items-center justify-center"
                        >
                          -
                        </button>
                        <input
                          id="productQtyInput"
                          type="number"
                          min={minOrderQty}
                          step={customQtyStep}
                          value={customQtyInput}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setCustomQtyInput(raw);
                            const parsed = parseInt(raw, 10);
                            if (Number.isInteger(parsed) && parsed >= minOrderQty) {
                              setQuantity(parsed);
                            }
                          }}
                          onBlur={() => {
                            const parsed = parseInt(customQtyInput, 10);
                            const safe = Number.isInteger(parsed) && parsed >= minOrderQty ? parsed : minOrderQty;
                            setCustomQtyInput(String(safe));
                            setQuantity(safe);
                          }}
                          className="w-28 min-h-[42px] px-3 py-2 bg-white border border-slate-300 rounded-xl font-bold text-sm text-center text-slate-900 focus:outline-none focus:border-[#025afc]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = validQty + customQtyStep;
                            setCustomQtyInput(String(next));
                            setQuantity(next);
                          }}
                          aria-label="Increase quantity"
                          className="w-10 h-10 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold hover:border-[#025afc] hover:text-[#025afc] transition cursor-pointer flex items-center justify-center"
                        >
                          +
                        </button>
                        <span className="text-[13px] font-bold text-slate-600">{pUnit}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[12px] font-semibold text-slate-500 block">
                          {validQty.toLocaleString()} {pUnit} × ₹{unitPrice.toFixed(2)}
                        </span>
                        <span className="text-[14px] font-bold text-[#025afc]">
                          ₹{totalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {minOrderQty > 1 && (
                      <div className="text-[11px] font-bold text-amber-700 flex items-center justify-between">
                        <span>Minimum order locked at {minOrderQty} {pUnit}</span>
                        {parseInt(customQtyInput, 10) < minOrderQty && (
                          <span className="text-rose-600">Must be at least {minOrderQty} {pUnit}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* UPLOAD YOUR DESIGN BOX */}
              <div className="bg-[#FAFBFD] p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-3.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FiUploadCloud className="w-5 h-5 text-[#025afc]" />
                    <h4 className="font-bold text-[13.5px] text-slate-900 uppercase tracking-wide m-0">
                      {isSocialService ? 'Upload Brand Logo / Reference (Optional)' : 'Upload Your Design'}
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    CDR, PSD, AI, PDF up to {APP_CONFIG.MAX_ARTWORK_FILE_SIZE_MB}MB
                  </span>
                </div>

                <div className={`grid grid-cols-1 ${product.enableBackDesignUpload || (selectedVariants.sides?.toLowerCase().includes('double') || selectedVariants.sides?.toLowerCase().includes('both')) ? 'sm:grid-cols-2' : ''} gap-3`}>
                  {/* Front Design Dropzone */}
                  <div className="space-y-2">
                    <label className={`min-h-[124px] border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center group relative ${uploadedFrontFile?.secureUrl ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 hover:border-[#025afc] bg-white'}`}>
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto mb-1.5 transition-transform ${uploadedFrontFile?.secureUrl ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-[#025afc] group-hover:scale-105'}`}>
                        {uploadedFrontFile?.secureUrl ? <FiCheckCircle className="w-5 h-5" /> : <FiUploadCloud className="w-5 h-5" />}
                      </div>

                      {uploadingFront ? (
                        <div className="w-full max-w-[240px] space-y-1.5">
                          <span className="font-bold text-[12.5px] text-blue-700 block">
                            Uploading to Cloud... {frontUploadProgress}%
                          </span>
                          <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-[#025afc] h-2 rounded-full transition-all duration-150"
                              style={{ width: `${frontUploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : uploadedFrontFile?.secureUrl ? (
                        <>
                          <span className="font-bold text-[13px] text-emerald-900 block max-w-full truncate px-2">
                            {uploadedFrontFile.originalFileName || uploadedFrontFile.fileName}
                          </span>
                          <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
                            {((uploadedFrontFile.fileSize || 0) / (1024 * 1024)).toFixed(2)} MB • Uploaded Ready
                          </span>
                          <span className="text-[11px] text-[#025afc] underline font-bold mt-1">
                            Click to replace file
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-bold text-[13px] text-slate-900 block">
                            {isSocialService ? 'Brand Assets / Reference File' : 'Front Design'}
                          </span>
                          <span className="text-[11.5px] text-slate-500 font-medium block mt-0.5">
                            Drop file or <span className="text-[#025afc] underline font-bold">browse</span>
                          </span>
                        </>
                      )}

                      <input
                        type="file"
                        accept=".pdf,.ai,.psd,.cdr,.jpg,.jpeg,.png,.svg,.webp,.zip"
                        disabled={uploadingFront}
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleArtworkFileSelect(e.target.files[0], 'front');
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>

                    {uploadedFrontFile?.secureUrl && (
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11.5px]">
                        <span className="font-semibold text-slate-600 truncate">
                          {uploadedFrontFile.isLargeFile ? 'Auto-cleans after 7 days' : 'Saved securely'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedFrontFile(null);
                            setFrontUploadProgress(0);
                          }}
                          className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 bg-transparent border-none cursor-pointer"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    )}
                    {frontUploadError && (
                      <p className="text-[11.5px] font-bold text-rose-600 m-0">{frontUploadError}</p>
                    )}
                  </div>

                  {/* Back Design Dropzone (if double-sided, or if admin explicitly enables it) */}
                  {product.enableBackDesignUpload || (selectedVariants.sides?.toLowerCase().includes('double') || selectedVariants.sides?.toLowerCase().includes('both')) ? (
                    <div className="space-y-2">
                      <label className={`min-h-[124px] border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center group ${uploadedBackFile?.secureUrl ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 hover:border-[#025afc] bg-white'}`}>
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto mb-1.5 transition-transform ${uploadedBackFile?.secureUrl ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-[#025afc] group-hover:scale-105'}`}>
                          {uploadedBackFile?.secureUrl ? <FiCheckCircle className="w-5 h-5" /> : <FiUploadCloud className="w-5 h-5" />}
                        </div>

                        {uploadingBack ? (
                          <div className="w-full max-w-[240px] space-y-1.5">
                            <span className="font-bold text-[12.5px] text-blue-700 block">
                              Uploading Back... {backUploadProgress}%
                            </span>
                            <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="bg-[#025afc] h-2 rounded-full transition-all duration-150"
                                style={{ width: `${backUploadProgress}%` }}
                              />
                            </div>
                          </div>
                        ) : uploadedBackFile?.secureUrl ? (
                          <>
                            <span className="font-bold text-[13px] text-emerald-900 block max-w-full truncate px-2">
                              {uploadedBackFile.originalFileName || uploadedBackFile.fileName}
                            </span>
                            <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
                              {((uploadedBackFile.fileSize || 0) / (1024 * 1024)).toFixed(2)} MB • Uploaded Ready
                            </span>
                            <span className="text-[11px] text-[#025afc] underline font-bold mt-1">
                              Click to replace file
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-bold text-[13px] text-slate-900 block">Back Design</span>
                            <span className="text-[11.5px] text-slate-500 font-medium block mt-0.5">
                              Drop file or <span className="text-[#025afc] underline font-bold">browse</span>
                            </span>
                          </>
                        )}

                        <input
                          type="file"
                          accept=".pdf,.ai,.psd,.cdr,.jpg,.jpeg,.png,.svg,.webp,.zip"
                          disabled={uploadingBack}
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              handleArtworkFileSelect(e.target.files[0], 'back');
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>

                      {uploadedBackFile?.secureUrl && (
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-[11.5px]">
                          <span className="font-semibold text-slate-600 truncate">
                            {uploadedBackFile.isLargeFile ? 'Auto-cleans after 7 days' : 'Saved securely'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setUploadedBackFile(null);
                              setBackUploadProgress(0);
                            }}
                            className="text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 bg-transparent border-none cursor-pointer"
                          >
                            <FiTrash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      )}
                      {backUploadError && (
                        <p className="text-[11.5px] font-bold text-rose-600 m-0">{backUploadError}</p>
                      )}
                    </div>
                  ) : null}
                </div>

                <p className="text-[11px] text-slate-500 font-medium text-center m-0">
                  PDF, AI, PSD, CDR, JPG, PNG, SVG, WEBP, ZIP — Max {APP_CONFIG.MAX_ARTWORK_FILE_SIZE_MB}MB
                </p>

                {/* Design Notes Textarea */}
                <textarea
                  rows={2}
                  value={designNotes}
                  onChange={(e) => setDesignNotes(e.target.value)}
                  placeholder={isSocialService
                    ? 'Project brief: business name, offer details, brand colors, target audience, or reference links...'
                    : 'Design notes or special instructions (e.g., color preferences, size, text changes)...'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-[13.5px] font-medium text-slate-800 bg-white focus:outline-none focus:border-[#025afc] resize-none"
                />
              </div>

              {/* ORDER SUMMARY LIGHT BLUE CARD */}
              <div className="bg-[#eff6ff] text-slate-900 rounded-2xl p-5 sm:p-6 border border-blue-200/80 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-blue-200/70 pb-3">
                  <h4 className="font-bold text-base sm:text-lg text-slate-900 m-0">
                    Order Summary
                  </h4>
                  <span className="text-[11px] font-bold text-[#025afc] bg-white px-2.5 py-1 rounded-full uppercase tracking-wider border border-blue-200/80">
                    Price Breakdown
                  </span>
                </div>

                <div className="divide-y divide-blue-200/50 text-[13.5px]">
                  {/* Selected Options List with Price Modifiers */}
                  {orderSummaryItems.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-4 py-2.5 first:pt-0">
                      <span className="text-slate-600 uppercase text-[11.5px] font-bold tracking-wider shrink-0">
                        {item.label}
                      </span>
                      <div className="text-right flex flex-wrap items-center justify-end gap-1.5">
                        <span className="font-bold text-slate-800">
                          {item.value}
                        </span>
                        {item.priceModifier > 0 && (
                          <span className="inline-block text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/80">
                            +₹{item.priceModifier.toFixed(2)}/{unitSingular}
                          </span>
                        )}
                        {item.priceModifier < 0 && (
                          <span className="inline-block text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/80">
                            -₹{Math.abs(item.priceModifier).toFixed(2)}/{unitSingular}
                          </span>
                        )}
                        {!item.isBase && item.priceModifier === 0 && (
                          <span className="inline-block text-[10px] font-semibold text-slate-500 bg-white/80 px-2 py-0.5 rounded border border-slate-200/80">
                            Included
                          </span>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Quantity Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-slate-600 uppercase text-[11.5px] font-bold tracking-wider">Quantity</span>
                    <span className="font-bold text-slate-900">{validQty.toLocaleString()} {pUnit}</span>
                  </div>

                  {/* Unit Price Row */}
                  <div className="flex items-center justify-between py-2.5">
                    <span className="text-slate-600 uppercase text-[11.5px] font-bold tracking-wider">Net Unit Price</span>
                    <span className="font-bold text-slate-900">₹{unitPrice.toFixed(2)}/{unitSingular}</span>
                  </div>

                  {tierCapUpgrade && (
                    <div className="flex items-center justify-between py-2.5 text-emerald-700 font-bold text-xs">
                      <span>Next-Tier Price Cap Savings</span>
                      <span>-₹{(tierCapUpgrade.originalTotal - tierCapUpgrade.targetTotal).toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Highlighted Final Payable Row */}
                <div className="bg-white/90 rounded-xl px-4 py-3.5 border border-blue-200/90 flex items-center justify-between gap-4 shadow-2xs">
                  <div>
                    <span className="font-bold text-slate-900 text-base sm:text-lg block leading-tight">Total Payable</span>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-[11.5px] text-slate-500 font-semibold">
                        {validQty.toLocaleString()} {pUnit} × ₹{unitPrice.toFixed(2)}/{unitSingular}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-[10.5px] uppercase tracking-wide">
                        Inclusive of all taxes
                      </span>
                    </div>
                  </div>
                  <span className="font-bold text-2xl sm:text-[26px] text-[#025afc]">
                    ₹{totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* DESIGN GUIDELINES CONFIRMATION CHECKBOX */}
              <div
                id="design-guidelines-confirm-box"
                className={`rounded-xl p-4 border-2 transition-all ${designGuidelinesConfirmed
                  ? 'bg-emerald-50/80 border-emerald-400'
                  : showGuidelinesConfirmError
                    ? 'bg-rose-50 border-rose-400'
                    : 'bg-slate-50 border-slate-200 hover:border-blue-300'
                  }`}
              >
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={designGuidelinesConfirmed}
                    onChange={(e) => {
                      setDesignGuidelinesConfirmed(e.target.checked);
                      if (e.target.checked) setShowGuidelinesConfirmError(false);
                    }}
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${designGuidelinesConfirmed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-400 text-transparent'
                      }`}
                  >
                    <FiCheck className="w-3.5 h-3.5" />
                  </span>
                  <div className="space-y-1 flex-1">
                    <span className={`text-[13.5px] font-bold block leading-snug ${designGuidelinesConfirmed ? 'text-emerald-950' : 'text-slate-900'}`}>
                      {isSocialService
                        ? 'I confirm the service requirements & deliverables are ready'
                        : 'I confirm that my design is checked & OK for printing'}
                    </span>
                    <span className="text-[12px] text-slate-600 font-medium block leading-relaxed">
                      {isSocialService ? (
                        <>I have reviewed the service deliverables, turnaround time, and pricing details before placing this order.</>
                      ) : (
                        <>
                          I have reviewed the{' '}
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.preventDefault();
                              setOpenAccordion('guidelines');
                              const el = document.getElementById('design-guidelines-accordion');
                              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            }}
                            className="text-[#025afc] underline font-bold bg-transparent border-none p-0 cursor-pointer"
                          >
                            Design Guidelines
                          </button>{' '}
                          and approve this artwork to be printed as submitted.
                        </>
                      )}
                    </span>
                    {showGuidelinesConfirmError && !designGuidelinesConfirmed && (
                      <span className="text-[12px] font-bold text-rose-600 block pt-0.5">
                        {isSocialService
                          ? 'Please check this box to confirm your service order before adding to cart.'
                          : 'Please check this box to confirm your design before adding to cart.'}
                      </span>
                    )}
                  </div>
                </label>
              </div>

              {/* ADD TO CART MAIN BUTTON */}
              <div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={uploadingFront || uploadingBack}
                  className="w-full min-h-[52px] py-3.5 px-6 rounded-xl bg-[#025afc] hover:bg-[#6a32f0] disabled:opacity-60 text-white font-bold text-[15px] uppercase tracking-wider shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all border-none active:scale-[0.99]"
                >
                  {uploadingFront || uploadingBack ? (
                    <>Uploading Design File...</>
                  ) : addedSuccess ? (
                    <>
                      <FiCheckCircle className="w-5 h-5 text-white" /> Added to Cart!
                    </>
                  ) : (
                    <>
                      <FiShoppingBag className="w-5 h-5" /> Add to Cart — ₹{totalPrice.toFixed(2)}
                    </>
                  )}
                </button>
              </div>

              {/* MINT GREEN INFO CARD */}
              <div className="bg-[#ECFDF5] border border-emerald-200/90 rounded-xl p-4 space-y-1 text-slate-800">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-[13.5px]">
                  <FiCheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                  <span>No design ready? No problem!</span>
                </div>
                <p className="text-[12.5px] font-medium text-emerald-950/80 leading-relaxed pl-6.5 m-0">
                  Upload your artwork after placing the order, or request free design assistance from our experts during checkout.
                </p>
              </div>

              {/* PRODUCT SUMMARY SNIPPET NOTE */}
              {/* {(product.summary || product.description) && (
                <div className="text-[13px] font-medium text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                  {product.summary || product.description}
                </div>
              )} */}

              {/* DISPATCH / DELIVERY & WHATSAPP SUPPORT LINES */}
              <div className="space-y-2 text-[13px] font-bold text-slate-700 pt-0.5">
                <div className="flex items-center gap-2">
                  <FiTruck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isSocialService ? 'Turnaround' : 'Dispatch'}:{' '}
                    <strong className="text-slate-900">
                      {isSocialService ? (product.deliveryTime || '24-48 Hours') : '2-3 Working Days'}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="text-[#25D366] font-bold">💬</span>
                  <span>Need urgent delivery or custom sizes? <a href="https://wa.me/919669155225" target="_blank" rel="noopener noreferrer" className="text-[#025afc] hover:underline font-bold">WhatsApp us</a></span>
                </div>
              </div>

              {/* CTA ACTION BUTTONS: GET QUOTE & CALL NOW */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href="https://wa.me/919669155225?text=Hello%20VisualBlink,%20I%20need%20a%20quote%20for%20product%20details"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[13.5px] uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors border-none text-decoration-none"
                >
                  <FiFileText className="w-4 h-4" /> Get Quote On WhatsApp
                </a>
                <a
                  href="tel:+919669155225"
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[13.5px] uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors border-none text-decoration-none"
                >
                  <FiZap className="w-4 h-4" /> Call Now
                </a>
              </div>

            </div>

            {/* PRODUCT DETAILS ACCORDION DROPDOWN TABS */}
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden text-[14px] mt-6">
              {/* Product Description */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'description' ? null : 'description')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between cursor-pointer border-none bg-transparent hover:bg-slate-50 transition"
                >
                  <span className="flex items-center gap-2">
                    <FiFileText className="w-4 h-4 text-[#025afc]" /> Product Description & Overview
                  </span>
                  {openAccordion === 'description' ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === 'description' && (
                  <div className="p-4 pt-0 text-slate-600 leading-relaxed text-[13.5px] space-y-2.5">
                    {(() => {
                      const explicitPts = Array.isArray(product.descriptionPoints)
                        ? product.descriptionPoints.map((p) => String(p || '').trim()).filter(Boolean)
                        : [];
                      const rawDesc = String(product.description || product.summary || '').trim();
                      const descLines = rawDesc
                        ? rawDesc.split(/\r?\n/).map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
                        : [];

                      if (explicitPts.length > 0) {
                        return (
                          <>
                            {rawDesc && (
                              <p className="font-medium text-slate-700 m-0 whitespace-pre-line">{rawDesc}</p>
                            )}
                            <ul className="space-y-1.5 list-none p-0 m-0">
                              {explicitPts.map((pt, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                  <span className="w-2 h-2 rounded-full bg-[#025afc] shrink-0 mt-1.5" />
                                  <span className="font-medium text-slate-700">{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </>
                        );
                      }

                      if (descLines.length > 1) {
                        return (
                          <ul className="space-y-1.5 list-none p-0 m-0">
                            {descLines.map((pt, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="w-2 h-2 rounded-full bg-[#025afc] shrink-0 mt-1.5" />
                                <span className="font-medium text-slate-700">{pt}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      }

                      return (
                        <p className="font-medium m-0">
                          {rawDesc || 'High-quality custom print product crafted with premium finishing and offset litho precision.'}
                        </p>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Design Guidelines (Dynamic Storefront Preflight Rules) */}
              <div id="design-guidelines-accordion">
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'guidelines' ? null : 'guidelines')}
                  className="w-full p-4 text-left font-bold text-slate-900 flex items-center justify-between cursor-pointer border-none bg-transparent hover:bg-slate-50 transition"
                >
                  <span className="flex items-center gap-2">
                    <FiCheckCircle className={`w-4 h-4 ${designGuidelinesConfirmed ? 'text-emerald-600' : 'text-[#025afc]'}`} />
                    <span>{isSocialService ? 'Service Brief & Guidelines' : 'Design Guidelines'}</span>
                    {designGuidelinesConfirmed && (
                      <span className="text-[10.5px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        Confirmed
                      </span>
                    )}
                  </span>
                  {openAccordion === 'guidelines' ? <FiChevronUp className="w-4 h-4 text-slate-400" /> : <FiChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openAccordion === 'guidelines' && (
                  <div className="p-4 pt-0 text-slate-600 text-[13px] space-y-3">
                    <ul className="space-y-2 list-none p-0 m-0">
                      {guidelinesList.map((guideline, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="w-5 h-5 rounded-full bg-blue-100 text-[#025afc] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="font-medium text-slate-700 leading-relaxed text-[13px]">
                            {guideline}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <label className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors select-none ${designGuidelinesConfirmed ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-blue-50/60 border-blue-200 text-slate-800 hover:border-[#025afc]'}`}>
                      <input
                        type="checkbox"
                        checked={designGuidelinesConfirmed}
                        onChange={(e) => {
                          setDesignGuidelinesConfirmed(e.target.checked);
                          if (e.target.checked) setShowGuidelinesConfirmError(false);
                        }}
                        className="sr-only"
                      />
                      <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${designGuidelinesConfirmed ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-400 text-transparent'}`}>
                        <FiCheck className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-bold text-[13px]">
                        {isSocialService
                          ? 'OK, I confirm the service brief and deliverables are ready to proceed.'
                          : 'OK, I confirm my design follows all guidelines and is ready to print.'}
                      </span>
                    </label>
                  </div>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* GOOGLE REVIEWS SECTION (Matching Screenshot 2) */}
      <GoogleReviewsSection reviews={testimonials} avgRating={avgRating} totalReviews={totalReviews} />

      {/* DYNAMIC RELATED PRODUCTS SECTION (Matching Screenshot 3) */}
      {relatedProductsList.length > 0 && (
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 mt-12 space-y-6">
          <div className="border-t border-slate-200 pt-8">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
              Related products
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProductsList.map((relProd) => {
              const relImg = relProd.images?.[0] || relProd.image;
              const relPrice = relProd.basePrice ?? relProd.price ?? relProd.tieredPricing?.[0]?.pricePerUnit ?? 0;
              return (
                <div key={relProd.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:border-blue-300 transition-all flex flex-col justify-between group">
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                      {relImg ? (
                        <img src={relImg} alt={relProd.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                          <FiPackage className="w-8 h-8 text-slate-300" />
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/90 text-[#025afc] font-bold text-[10px] uppercase border border-slate-200">
                        {relProd.category || 'Printing'}
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-2 min-h-[2.5rem] group-hover:text-[#025afc] transition-colors">
                        {relProd.title}
                      </h4>
                      <div className="flex items-baseline gap-1 text-slate-500 text-xs font-bold">
                        <span>From</span>
                        <span className="text-base font-bold text-[#025afc]">₹{relPrice}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        if (onSelectProduct) {
                          onSelectProduct(relProd);
                        }
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full py-2.5 rounded-xl bg-[#07152F] hover:bg-[#025afc] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors border-none cursor-pointer"
                    >
                      Select options
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ArtworkUploadModal
        isOpen={isArtworkModalOpen}
        onClose={() => setIsArtworkModalOpen(false)}
        onConfirmUpload={handleConfirmArtworkUpload}
        productTitle={product.title || product.name}
      />

      {/* Sticky Bottom Go To Cart Popup */}
      {addedSuccess && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50 flex items-center justify-between sm:justify-center sm:gap-6 animate-slideUp">
          <div className="flex items-center gap-3">
            <FiCheckCircle className="w-6 h-6 text-emerald-500" />
            <div>
              <h4 className="font-bold text-slate-900 text-[15px]">Item added to cart</h4>
              <p className="text-xs font-medium text-slate-500 hidden sm:block">You can continue shopping or proceed to checkout.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateCart}
            className="bg-[#025afc] hover:bg-[#6a32f0] text-white px-6 py-3 rounded-xl font-bold text-sm uppercase tracking-wider transition-colors shadow-md shadow-blue-500/20 cursor-pointer border-none"
          >
            Go To Cart
          </button>
        </div>
      )}
    </div>
  );
}
