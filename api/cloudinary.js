import crypto from 'crypto';
import { adminDb } from './_services/firebaseAdmin.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const LARGE_FILE_BYTES = 10 * 1024 * 1024; // 10MB threshold

function signParams(paramsObj, apiSecret) {
    const sortedKeys = Object.keys(paramsObj)
        .filter((k) => paramsObj[k] !== undefined && paramsObj[k] !== null && paramsObj[k] !== '')
        .sort();
    const toSign = sortedKeys.map((k) => `${k}=${paramsObj[k]}`).join('&');
    return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

async function destroyCloudinaryAsset({ cloudName, apiKey, apiSecret, publicId, resourceType }) {
    if (!publicId || String(publicId).startsWith('local_')) {
        return { result: 'skipped_local' };
    }

    const candidates = Array.from(
        new Set([resourceType, 'raw', 'image', 'video'].filter(Boolean))
    );

    let lastResult = null;
    for (const rType of candidates) {
        const timestamp = Math.round(Date.now() / 1000);
        const signature = signParams({ public_id: publicId, timestamp }, apiSecret);

        const formData = new FormData();
        formData.append('public_id', publicId);
        formData.append('api_key', apiKey);
        formData.append('timestamp', timestamp.toString());
        formData.append('signature', signature);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${rType}/destroy`, {
            method: 'POST',
            body: formData
        });
        const data = await res.json();
        lastResult = { ...data, resourceType: rType };
        if (res.ok && data.result === 'ok') {
            return lastResult;
        }
    }
    return lastResult || { result: 'not_found' };
}

function matchesTargetFile(entry, { publicId, fileUrl, fileName }) {
    if (!entry || typeof entry === 'string') {
        return typeof entry === 'string' && fileName && entry === fileName;
    }
    if (publicId && entry.publicId && entry.publicId === publicId) return true;
    const entryUrl = entry.secureUrl || entry.url || entry.previewUrl;
    if (fileUrl && entryUrl && entryUrl === fileUrl) return true;
    if (fileName && (entry.fileName === fileName || entry.originalFileName === fileName)) return true;
    return false;
}

function markFileDeleted(entry, reason = 'deleted', deletedBy = 'admin') {
    const nowIso = new Date().toISOString();
    if (typeof entry === 'string') {
        return {
            fileName: entry,
            originalFileName: entry,
            status: reason,
            deletedAt: nowIso,
            deletedBy,
            secureUrl: null,
            url: null
        };
    }
    return {
        ...entry,
        status: reason,
        deletedAt: nowIso,
        deletedBy,
        secureUrl: null,
        url: null,
        previewUrl: null
    };
}

function isFileExpiredBigFile(entry, orderCreatedAt, nowMs) {
    if (!entry || typeof entry !== 'object') return false;
    if (entry.status === 'deleted' || entry.status === 'auto_deleted_7d') return false;
    if (!entry.publicId || String(entry.publicId).startsWith('local_')) return false;
    if (!entry.secureUrl && !entry.url) return false;

    const sizeBytes = Number(entry.fileSize || entry.bytes || 0);
    const isLarge = Boolean(entry.isLargeFile) || sizeBytes > LARGE_FILE_BYTES;
    if (!isLarge) return false;

    if (entry.expiresAt) {
        const expMs = new Date(entry.expiresAt).getTime();
        if (!Number.isNaN(expMs)) return nowMs >= expMs;
    }

    const uploadedMs = new Date(entry.uploadedAt || orderCreatedAt || 0).getTime();
    if (!Number.isNaN(uploadedMs) && uploadedMs > 0) {
        return (nowMs - uploadedMs) >= SEVEN_DAYS_MS;
    }
    return false;
}

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME || 'luq2xhci';
    const apiKey = process.env.CLOUDINARY_API_KEY || '289243668461982';
    const apiSecret = process.env.CLOUDINARY_API_SECRET || 'CFwH8Mtwyl3MEOrqWSh8E8Ihj1U';

    try {
        const body = req.body || {};
        const action = req.query?.action || body.action;

        // 0. List existing assets from Cloudinary Admin API (images, videos, raw/CDR files)
        if (action === 'list') {
            const requestedType = req.query?.resourceType || body.resourceType || 'all';
            const typesToFetch = requestedType === 'all'
                ? ['image', 'video', 'raw']
                : [requestedType];

            const authHeader = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;
            const collected = [];

            for (const rType of typesToFetch) {
                try {
                    const listUrl = `https://api.cloudinary.com/v1_1/${cloudName}/resources/${rType}?max_results=80&direction=desc`;
                    const listRes = await fetch(listUrl, {
                        headers: { Authorization: authHeader }
                    });
                    if (listRes.ok) {
                        const listData = await listRes.json();
                        const items = Array.isArray(listData.resources) ? listData.resources : [];
                        items.forEach((item) => {
                            const url = item.secure_url || item.url;
                            if (!url) return;
                            const parts = (item.public_id || '').split('/');
                            const rawName = parts[parts.length - 1] || item.public_id || 'asset';
                            const fileName = item.format && !rawName.toLowerCase().endsWith(`.${item.format.toLowerCase()}`)
                                ? `${rawName}.${item.format}`
                                : rawName;
                            collected.push({
                                publicId: item.public_id,
                                url,
                                secureUrl: url,
                                resourceType: item.resource_type || rType,
                                format: item.format || '',
                                bytes: item.bytes || 0,
                                width: item.width || null,
                                height: item.height || null,
                                folder: item.folder || '',
                                fileName,
                                createdAt: item.created_at || ''
                            });
                        });
                    }
                } catch (listErr) {
                    console.warn(`[Cloudinary List ${rType}] note:`, listErr.message);
                }
            }

            collected.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            return res.status(200).json({
                success: true,
                resources: collected
            });
        }

        // 1. Delete single design file from Cloudinary + mark deleted in Firestore order
        if (action === 'delete') {
            const { publicId, resourceType, orderDocId, fileUrl, fileName } = body;
            let destroyRes = null;
            if (publicId) {
                destroyRes = await destroyCloudinaryAsset({
                    cloudName,
                    apiKey,
                    apiSecret,
                    publicId,
                    resourceType
                });
            }

            let firestoreUpdated = false;
            if (orderDocId && adminDb) {
                try {
                    const orderRef = adminDb.collection('orders').doc(String(orderDocId));
                    const snap = await orderRef.get();
                    if (snap.exists) {
                        const data = snap.data();
                        const updatePayload = {};
                        const target = { publicId, fileUrl, fileName };

                        if (Array.isArray(data.artwork)) {
                            updatePayload.artwork = data.artwork.map((art) =>
                                matchesTargetFile(art, target) ? markFileDeleted(art, 'deleted', 'admin') : art
                            );
                        }
                        if (Array.isArray(data.artworkFiles)) {
                            updatePayload.artworkFiles = data.artworkFiles.map((art) =>
                                matchesTargetFile(art, target) ? markFileDeleted(art, 'deleted', 'admin') : art
                            );
                        }
                        if (data.artworkFile && matchesTargetFile(data.artworkFile, target)) {
                            updatePayload.artworkFile = markFileDeleted(data.artworkFile, 'deleted', 'admin');
                        }
                        if (Array.isArray(data.items)) {
                            updatePayload.items = data.items.map((item) => {
                                if (!Array.isArray(item.artworkFiles)) return item;
                                return {
                                    ...item,
                                    artworkFiles: item.artworkFiles.map((art) =>
                                        matchesTargetFile(art, target) ? markFileDeleted(art, 'deleted', 'admin') : art
                                    )
                                };
                            });
                        }

                        if (Object.keys(updatePayload).length > 0) {
                            updatePayload.updatedAt = new Date().toISOString();
                            await orderRef.update(updatePayload);
                            firestoreUpdated = true;
                        }
                    }
                } catch (dbErr) {
                    console.warn('[Cloudinary Delete] Firestore update note:', dbErr.message);
                }
            }

            return res.status(200).json({
                success: true,
                cloudinary: destroyRes,
                firestoreUpdated
            });
        }

        // 2. Auto-cleanup expired large design files (> 7 days old)
        if (action === 'cleanup-expired') {
            if (!adminDb) {
                return res.status(200).json({
                    success: true,
                    checkedOrders: 0,
                    deletedCount: 0,
                    note: 'Firebase Admin not configured in this environment.'
                });
            }

            const nowMs = Date.now();
            const ordersSnap = await adminDb.collection('orders').limit(300).get();
            let deletedCount = 0;
            const deletedFiles = [];

            for (const docSnap of ordersSnap.docs) {
                const order = docSnap.data();
                const createdAt = order.createdAt;
                let orderChanged = false;
                const updatePayload = {};
                const destroyedKeys = new Set();

                const processEntry = async (entry) => {
                    if (!isFileExpiredBigFile(entry, createdAt, nowMs)) return entry;
                    orderChanged = true;
                    const key = `${entry.publicId}`;
                    if (!destroyedKeys.has(key)) {
                        destroyedKeys.add(key);
                        try {
                            await destroyCloudinaryAsset({
                                cloudName,
                                apiKey,
                                apiSecret,
                                publicId: entry.publicId,
                                resourceType: entry.cloudinaryResourceType || 'raw'
                            });
                            deletedCount += 1;
                            deletedFiles.push({
                                orderId: order.orderId || docSnap.id,
                                fileName: entry.fileName || entry.originalFileName,
                                publicId: entry.publicId
                            });
                        } catch (err) {
                            console.warn(`[AutoCleanup] Failed destroying ${entry.publicId}:`, err.message);
                        }
                    }
                    return markFileDeleted(entry, 'auto_deleted_7d', 'auto_7d_cleanup');
                };

                if (Array.isArray(order.artwork)) {
                    const nextArtwork = [];
                    for (const art of order.artwork) {
                        nextArtwork.push(await processEntry(art));
                    }
                    updatePayload.artwork = nextArtwork;
                }

                if (Array.isArray(order.artworkFiles)) {
                    const nextArtworkFiles = [];
                    for (const art of order.artworkFiles) {
                        nextArtworkFiles.push(await processEntry(art));
                    }
                    updatePayload.artworkFiles = nextArtworkFiles;
                }

                if (Array.isArray(order.items)) {
                    const nextItems = [];
                    for (const item of order.items) {
                        if (!Array.isArray(item.artworkFiles)) {
                            nextItems.push(item);
                            continue;
                        }
                        const nextItemFiles = [];
                        for (const art of item.artworkFiles) {
                            nextItemFiles.push(await processEntry(art));
                        }
                        nextItems.push({ ...item, artworkFiles: nextItemFiles });
                    }
                    updatePayload.items = nextItems;
                }

                if (orderChanged) {
                    updatePayload.updatedAt = new Date().toISOString();
                    await docSnap.ref.update(updatePayload);
                }
            }

            return res.status(200).json({
                success: true,
                checkedOrders: ordersSnap.size,
                deletedCount,
                deletedFiles
            });
        }

        // 3. Direct Proxy Upload (if file is provided or action is upload)
        const { file, folder = 'products' } = body;
        if (file || action === 'upload') {
            if (!file) {
                return res.status(400).json({ error: 'No file data provided' });
            }

            const folderName = `visualblink/${folder}`;
            const timestamp = Math.round(new Date().getTime() / 1000);
            const signature = signParams({ folder: folderName, timestamp }, apiSecret);

            const formData = new FormData();
            formData.append('file', file);
            formData.append('api_key', apiKey);
            formData.append('timestamp', timestamp.toString());
            formData.append('folder', folderName);
            formData.append('signature', signature);

            const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await uploadRes.json();
            if (!uploadRes.ok) {
                return res.status(uploadRes.status || 400).json({
                    error: data.error?.message || 'Cloudinary upload failed'
                });
            }

            return res.status(200).json({
                success: true,
                url: data.secure_url,
                secureUrl: data.secure_url,
                publicId: data.public_id,
                format: data.format,
                bytes: data.bytes,
                width: data.width,
                height: data.height
            });
        }

        // 4. Generate Upload Signature (for direct signed browser uploads)
        const folderName = folder ? `visualblink/${folder}` : 'visualblink/products';
        const timestamp = Math.round(new Date().getTime() / 1000);
        const signature = signParams({ folder: folderName, timestamp }, apiSecret);

        return res.status(200).json({
            success: true,
            cloudName,
            apiKey,
            timestamp,
            folder: folderName,
            signature
        });

    } catch (err) {
        console.error('Cloudinary API error:', err);
        return res.status(500).json({ error: err.message || 'Internal server error' });
    }
}
