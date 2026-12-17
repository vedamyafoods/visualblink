import React, { useState } from 'react';
import {
  X,
  Download,
  ExternalLink,
  Phone,
  Mail,
  MapPin,
  Building2,
  CheckCircle2,
  Truck,
  Package,
  FileText,
  Clock,
  DollarSign,
  Send,
  Layers,
  CreditCard,
  Link as LinkIcon,
  Copy,
  Share2,
  Check,
  Plus,
  Trash2,
  ShieldCheck,
  MessageSquare
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { deleteArtworkFromCloudinaryAndOrder, getCloudinaryDownloadUrl } from '../../../services/cloudinary';

const getExpiryLabel = (art, orderCreatedAt) => {
  if (!art || typeof art !== 'object') return null;
  if (art.status === 'deleted') return { text: 'Deleted by Admin', tone: 'slate' };
  if (art.status === 'auto_deleted_7d') return { text: 'Auto-deleted after 7 days', tone: 'amber' };

  const sizeBytes = Number(art.fileSize || art.bytes || 0);
  const isLarge = Boolean(art.isLargeFile) || sizeBytes > 10 * 1024 * 1024;
  if (!isLarge && !art.expiresAt) return null;

  const targetMs = art.expiresAt
    ? new Date(art.expiresAt).getTime()
    : (new Date(art.uploadedAt || orderCreatedAt || Date.now()).getTime() + 7 * 24 * 60 * 60 * 1000);
  const diffMs = targetMs - Date.now();
  if (Number.isNaN(diffMs)) return null;
  if (diffMs <= 0) return { text: 'Pending auto-cleanup', tone: 'amber' };
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diffMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  return {
    text: days > 0 ? `Auto-deletes in ${days}d ${hours}h` : `Auto-deletes in ${hours}h`,
    tone: days <= 1 ? 'amber' : 'blue'
  };
};

export const AdminOrderDetailModal = ({ isOpen, onClose, order }) => {
  const { updateOrderStatus, setActiveTab } = useAdmin();
  const [generatingInstId, setGeneratingInstId] = useState(null);
  const [copiedLink, setCopiedLink] = useState('');
  const [linkResult, setLinkResult] = useState(null);
  const [modalFeedback, setModalFeedback] = useState('');
  const [deletingKey, setDeletingKey] = useState(null);
  const [deletedKeys, setDeletedKeys] = useState({});

  if (!isOpen || !order) return null;

  const currentStatus = order.status || order.production?.status || 'Payment Confirmed';

  // Consolidate artwork files from order object (handles both objects and legacy string entries)
  const normalizeArt = (f, sourceItemName = '') => {
    if (typeof f === 'string') {
      return { fileName: f, originalFileName: f, sourceItemName };
    }
    return { ...f, sourceItemName: f.sourceItemName || sourceItemName };
  };

  let artworkFiles = [];
  if (order.artwork && Array.isArray(order.artwork) && order.artwork.length > 0) {
    artworkFiles = order.artwork.map((f) => normalizeArt(f));
  } else if (order.artworkFiles && Array.isArray(order.artworkFiles) && order.artworkFiles.length > 0) {
    artworkFiles = order.artworkFiles.map((f) => normalizeArt(f));
  } else if (order.artworkFile) {
    artworkFiles = [normalizeArt(order.artworkFile)];
  }

  // Also check individual items for attached artwork files
  if (order.items && Array.isArray(order.items)) {
    order.items.forEach(item => {
      if (item.artworkFiles && Array.isArray(item.artworkFiles)) {
        item.artworkFiles.forEach(rawFile => {
          const f = normalizeArt(rawFile, item.productName || item.name || '');
          const exists = artworkFiles.some((existing) =>
            (existing.publicId && f.publicId && existing.publicId === f.publicId) ||
            (existing.secureUrl && f.secureUrl && existing.secureUrl === f.secureUrl) ||
            (existing.fileName && f.fileName && existing.fileName === f.fileName)
          );
          if (!exists) {
            artworkFiles.push(f);
          }
        });
      }
    });
  }

  const handleDeleteArtwork = async (art, idx) => {
    const fileLabel = art.fileName || art.originalFileName || `Artwork #${idx + 1}`;
    if (!window.confirm(`Delete "${fileLabel}" permanently from Cloudinary to save bandwidth & storage? This cannot be undone.`)) {
      return;
    }

    const key = art.publicId || art.secureUrl || art.fileName || String(idx);
    setDeletingKey(key);
    try {
      await deleteArtworkFromCloudinaryAndOrder({
        publicId: art.publicId,
        resourceType: art.cloudinaryResourceType || 'raw',
        orderDocId: order.id,
        fileUrl: art.secureUrl || art.url || art.previewUrl,
        fileName: art.fileName || art.originalFileName
      });
      setDeletedKeys((prev) => ({ ...prev, [key]: true }));
    } catch (err) {
      alert(`Failed to delete file: ${err.message}`);
    } finally {
      setDeletingKey(null);
    }
  };

  const handleStatusChange = async (newStatus) => {
    await updateOrderStatus(order.id || order.orderId, newStatus);
  };

  const sendWhatsAppProof = () => {
    const phoneNum = (order.customer?.phone || '').replace(/[^0-9]/g, '');
    const message = `Hello ${order.customer?.name || 'Client'}, your order #${order.orderId || order.id} status is updated to: ${currentStatus}. Thank you for printing with VisualBlink!`;
    window.open(`https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const formattedDate = new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base tracking-tight text-white">
                  Order Details: #{order.orderId || order.id}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold text-[14px] border border-blue-400/30">
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid Online'}
                </span>
              </div>
              <p className="text-[14px] text-slate-400">Placed on {formattedDate}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors border-none cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-[14px] text-slate-900 bg-slate-50/50">

          {/* Top Operational Status Changer Banner */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">Current Order Status</span>
              <strong className="text-sm font-bold text-blue-700">{currentStatus}</strong>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="font-bold text-slate-700 whitespace-nowrap">Update Status:</label>
              <select
                value={currentStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-[14px] font-bold text-blue-900 focus:outline-none focus:border-blue-500 cursor-pointer shadow-2xs"
              >
                <option value="Payment Confirmed">Payment Confirmed</option>
                <option value="Artwork Verification">Artwork Verification</option>
                <option value="In Production">In Production</option>
                <option value="Quality Check">Quality Check</option>
                <option value="Packed & Ready">Packed & Ready</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>

          {/* Customer & Address Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
              <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-[14px] uppercase tracking-wider text-slate-400">
                Customer Info
              </h4>
              <div className="space-y-1.5 font-medium text-slate-700">
                <strong className="text-sm font-bold text-slate-900 block">{order.customer?.name || 'Customer'}</strong>
                <p className="flex items-center gap-1.5 text-slate-600"><Mail className="w-3.5 h-3.5 text-slate-400" /> {order.customer?.email}</p>
                <p className="flex items-center gap-1.5 text-slate-600"><Phone className="w-3.5 h-3.5 text-slate-400" /> {order.customer?.phone}</p>
                {order.customer?.company && (
                  <p className="flex items-center gap-1.5 text-slate-600"><Building2 className="w-3.5 h-3.5 text-slate-400" /> {order.customer.company} {order.customer.gstin ? `(GSTIN: ${order.customer.gstin})` : ''}</p>
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
              <h4 className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-[14px] uppercase tracking-wider text-slate-400">
                Shipping Destination
              </h4>
              <p className="text-slate-700 font-medium leading-relaxed">
                {order.deliveryAddress || order.shippingAddress?.fullAddress || 'Address not specified'}
              </p>
              {order.deliveryMethod && (
                <div className="pt-2 flex items-center gap-1.5 text-blue-600 font-bold">
                  <Truck className="w-4 h-4" /> {order.deliveryMethod}
                </div>
              )}
            </div>
          </div>

          {/* Client Uploaded Documents & Artwork Files Section */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" /> Client Uploaded Artwork Files ({artworkFiles.length})
              </h4>
              <span className="text-[11px] text-slate-500 font-semibold bg-slate-100 px-2.5 py-1 rounded-full">
                CDR/PSD/AI up to 200MB • Large files auto-delete in 7 days
              </span>
            </div>

            {artworkFiles.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 text-slate-500 text-center font-semibold">
                No uploaded artwork files attached to this order.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {artworkFiles.map((art, idx) => {
                  const key = art.publicId || art.secureUrl || art.fileName || String(idx);
                  const isLocallyDeleted = Boolean(deletedKeys[key]);
                  const isDeleted = isLocallyDeleted || art.status === 'deleted' || art.status === 'auto_deleted_7d';
                  const url = isDeleted ? null : (art.secureUrl || art.url || art.previewUrl);
                  const downloadUrl = url ? getCloudinaryDownloadUrl(url, art.cloudinaryResourceType) : null;
                  const ext = (art.format || art.fileType || art.fileName || 'file').split('.').pop().toLowerCase();
                  const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
                  const expiryInfo = isLocallyDeleted
                    ? { text: 'Deleted by Admin', tone: 'slate' }
                    : getExpiryLabel(art, order.createdAt);

                  return (
                    <div key={idx} className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDeleted ? 'bg-slate-100/70 border-slate-200 opacity-75' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        {isImage && url ? (
                          <img src={url} alt="Artwork" className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold text-[12px] flex items-center justify-center uppercase shrink-0">
                            {ext}
                          </div>
                        )}

                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <strong className="font-bold text-slate-900 truncate block text-[14px] max-w-[280px]">
                              {art.fileName || art.originalFileName || `Artwork File #${idx + 1}`}
                            </strong>
                            {art.side && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                                {art.side}
                              </span>
                            )}
                            {art.sourceItemName && (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200/80 text-slate-700 truncate max-w-[160px]">
                                {art.sourceItemName}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 font-mono">
                            <span>
                              {art.fileSize ? `${(art.fileSize / (1024 * 1024)).toFixed(2)} MB` : 'Original File'}
                            </span>
                            {expiryInfo && (
                              <span className={`px-2 py-0.5 rounded-full font-sans font-bold text-[10px] ${expiryInfo.tone === 'amber'
                                ? 'bg-amber-100 text-amber-800'
                                : expiryInfo.tone === 'blue'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-slate-200 text-slate-600'
                                }`}>
                                {expiryInfo.text}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {!isDeleted && (
                        <div className="flex items-center gap-2 shrink-0">
                          {downloadUrl && (
                            <a
                              href={downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={art.originalFileName || art.fileName || true}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[13px] flex items-center gap-1.5 transition-colors shadow-2xs text-decoration-none"
                            >
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={deletingKey === key}
                            onClick={() => handleDeleteArtwork(art, idx)}
                            className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[13px] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                            title="Delete file from Cloudinary to free storage & bandwidth"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{deletingKey === key ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Items Table, Selected Specs & Design Instructions */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h4 className="font-bold text-sm text-slate-900 border-b border-slate-100 pb-3">
              Order Items, Specifications &amp; Design Instructions
            </h4>

            <div className="divide-y divide-slate-100">
              {(order.items || []).map((item, idx) => {
                const optionEntries = Object.entries(item.selectedOptions || {}).filter(([_, val]) => val !== undefined && val !== null && val !== '');
                return (
                  <div key={idx} className="py-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <strong className="font-bold text-slate-900 text-[15px]">{item.productName || item.name}</strong>
                          {item.designConfirmed && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-bold">
                              <ShieldCheck className="w-3 h-3" /> Design OK Confirmed
                            </span>
                          )}
                        </div>
                        <span className="text-slate-600 text-[13px] font-semibold block mt-0.5">
                          Qty: {item.quantity || item.qty} • Unit Rate: ₹{Number(item.unitPrice || 0).toFixed(2)}
                        </span>
                      </div>
                      <span className="font-bold text-slate-900 text-base shrink-0">
                        ₹{(item.totalPrice || (item.unitPrice * (item.quantity || item.qty)) || 0).toLocaleString()}
                      </span>
                    </div>

                    {/* All Configured Product Options */}
                    {optionEntries.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {optionEntries.map(([optKey, optVal]) => (
                          <span
                            key={optKey}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11.5px] text-slate-700"
                          >
                            <span className="font-bold text-slate-500 uppercase text-[10px]">{optKey}:</span>
                            <span className="font-bold text-slate-900">{String(optVal)}</span>
                          </span>
                        ))}
                      </div>
                    ) : item.variant ? (
                      <p className="text-xs text-slate-500 font-medium m-0">{item.variant}</p>
                    ) : null}

                    {/* Customer's Design Notes / Special Instructions */}
                    {item.artworkNotes && (
                      <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[12.5px] text-amber-950 flex items-start gap-2">
                        <MessageSquare className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold uppercase text-[10px] tracking-wider text-amber-700 block">
                            Customer Design Instructions
                          </span>
                          <span className="font-medium whitespace-pre-wrap">{item.artworkNotes}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end">
              <div className="w-64 space-y-1.5 text-[14px] font-semibold text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-900">₹{(order.subtotal || order.pricing?.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee:</span>
                  <span className="font-bold text-slate-900">₹{(order.shippingFee || order.pricing?.shippingFee || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (Total):</span>
                  <span className="font-bold text-slate-900">
                    {order.pricing?.totalGst ? `₹${Number(order.pricing.totalGst).toLocaleString()}` : 'Included in Total'}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-blue-600">
                  <span>Total Amount:</span>
                  <span>₹{(order.totalAmount || order.pricing?.grandTotal || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Installments & Collections Overview Card */}
          {(() => {
            const grandTotal = Number(order.pricing?.grandTotal ?? order.totalAmount ?? 0);
            const paid = Number(
              order.totalCollected ??
              order.totalPaid ??
              order.payment?.paidAmount ??
              (order.paymentStatus === 'paid' ? grandTotal : 0)
            );
            const outstanding = Number(
              order.outstandingBalance ??
              order.payment?.remainingBalance ??
              Math.max(0, grandTotal - paid)
            );

            const handleGenerateModalPaymentLink = async (inst) => {
              setGeneratingInstId(inst.installmentId || inst.sequence || 1);
              setLinkResult(null);
              setModalFeedback('');

              try {
                const res = await fetch('/api/generate-payment-link', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    orderId: order.id || order.orderId,
                    installmentId: inst.installmentId || `inst_${inst.sequence || 1}`,
                    customAmount: inst.amount - (inst.paidAmount || 0)
                  })
                });

                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to create payment link.');

                setLinkResult({
                  instId: inst.installmentId,
                  linkUrl: data.linkUrl,
                  linkId: data.linkId
                });
                setModalFeedback('Cashfree link generated!');
              } catch (err) {
                alert(`Error generating payment link: ${err.message}`);
              } finally {
                setGeneratingInstId(null);
              }
            };

            const handleShareWhatsAppModal = (url, amount, instName) => {
              const rawPhone = (order.customer?.phone || '').replace(/[^0-9]/g, '');
              const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
              const msg = `Hello ${order.customer?.name || 'Customer'},\n\nHere is your secure Cashfree payment link for *Order #${order.orderNumber || order.orderId || order.id}* (${instName}):\n*Amount Due: ₹${Number(amount).toLocaleString()}*\n\n👉 Pay securely online here: ${url}\n\nThank you for choosing VisualBlink Printing!`;
              window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
            };

            return (
              <div className="bg-white p-5 rounded-2xl border border-purple-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between border-b border-purple-100 pb-2.5">
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-purple-600" /> Cashfree Installments & Collections
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      if (setActiveTab) setActiveTab('installments');
                      onClose();
                    }}
                    className="px-3 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs flex items-center gap-1 cursor-pointer border border-purple-200 transition"
                  >
                    Open Full Installments Hub →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Order</span>
                    <strong className="text-sm font-bold text-slate-900">
                      ₹{grandTotal.toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <span className="text-[10px] uppercase font-bold text-emerald-600 block">Verified Collected</span>
                    <strong className="text-sm font-bold text-emerald-700">
                      ₹{paid.toLocaleString()}
                    </strong>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
                    <span className="text-[10px] uppercase font-bold text-amber-600 block">Outstanding Balance</span>
                    <strong className="text-sm font-bold text-amber-700">
                      ₹{outstanding.toLocaleString()}
                    </strong>
                  </div>
                </div>

                {linkResult && (
                  <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-xs flex items-center justify-between gap-2">
                    <span className="font-mono text-purple-900 truncate">{linkResult.linkUrl}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(linkResult.linkUrl);
                          setCopiedLink('Copied');
                          setTimeout(() => setCopiedLink(''), 2000);
                        }}
                        className="px-2.5 py-1 bg-purple-600 text-white rounded-lg font-bold text-[11px] cursor-pointer"
                      >
                        {copiedLink ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                )}

                {order.installments && order.installments.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Milestones & Payment Links:</span>
                    <div className="divide-y divide-slate-100 text-xs">
                      {order.installments.map((inst, i) => {
                        const isPaid = inst.status === 'Paid';
                        const activeUrl = linkResult?.instId === inst.installmentId ? linkResult.linkUrl : inst.paymentLink?.linkUrl;

                        return (
                          <div key={inst.installmentId || i} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {inst.status}
                              </span>
                              <span className="font-bold text-slate-800">{inst.name}</span>
                            </div>

                            <div className="flex items-center gap-3 justify-between sm:justify-end">
                              <span className="font-bold font-mono text-slate-900">₹{Number(inst.amount).toLocaleString()}</span>

                              {!isPaid && (
                                <div className="flex items-center gap-1.5">
                                  <button
                                    disabled={generatingInstId === (inst.installmentId || inst.sequence)}
                                    onClick={() => handleGenerateModalPaymentLink(inst)}
                                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer transition border-none"
                                  >
                                    <LinkIcon className="w-3 h-3" />
                                    {generatingInstId === (inst.installmentId || inst.sequence) ? 'Generating...' : 'Payment Link'}
                                  </button>

                                  {activeUrl && (
                                    <>
                                      <button
                                        onClick={() => {
                                          navigator.clipboard.writeText(activeUrl);
                                          setCopiedLink('Copied');
                                          setTimeout(() => setCopiedLink(''), 2000);
                                        }}
                                        title="Copy Link"
                                        className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                      <button
                                        onClick={() => handleShareWhatsAppModal(activeUrl, inst.amount, inst.name)}
                                        title="Share on WhatsApp"
                                        className="p-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-md cursor-pointer"
                                      >
                                        <Share2 className="w-3 h-3" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={sendWhatsAppProof}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[14px] flex items-center gap-1.5 transition-colors cursor-pointer border-none"
            >
              <Send className="w-3.5 h-3.5" /> WhatsApp Status Update
            </button>

            <button
              type="button"
              onClick={() => {
                if (setActiveTab) setActiveTab('installments');
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-[14px] flex items-center gap-1.5 transition-colors cursor-pointer border-none shadow-sm"
            >
              <CreditCard className="w-3.5 h-3.5" /> Manage Installments & Links
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-[14px] cursor-pointer border-none transition-colors"
          >
            Close Window
          </button>
        </div>

      </div>
    </div>
  );
};
