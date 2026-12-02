import React, { useState, useEffect } from 'react';
import {
  Upload,
  Link2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  RotateCcw,
  Plus,
  Trash2,
  Star,
  Image as ImageIcon,
  Wand2,
} from 'lucide-react';
import {
  MediaUploadFolder,
  uploadImageToFirebaseStorage,
} from '../firebase';
import {
  normalizeHostedImageUrl,
  validateHostedImageUrl,
} from '../utils/imageHost';

interface OnlineImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: MediaUploadFolder;
  fallbackPreview?: string;
  placeholder?: string;
  helperText?: string;
  previewShape?: 'square' | 'landscape' | 'circle';
  onReset?: () => void;
  resetLabel?: string;
}

export const OnlineImageField: React.FC<OnlineImageFieldProps> = ({
  label,
  value,
  onChange,
  folder,
  fallbackPreview = '/assets/aistudio/Tech_Web_World_Esports_Emblem_755857cc.png',
  placeholder = 'https://i.ibb.co/... or Google Drive / Cloudinary / direct image URL',
  helperText,
  previewShape = 'landscape',
  onReset,
  resetLabel = 'Reset Default',
}) => {
  const [draftUrl, setDraftUrl] = useState(value || '');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [loadState, setLoadState] = useState<'idle' | 'loaded' | 'error'>('idle');
  const [dimensions, setDimensions] = useState<string | null>(null);

  useEffect(() => {
    setDraftUrl(value || '');
    setLoadState('idle');
    setDimensions(null);
  }, [value]);

  const effectivePreview = (draftUrl || '').trim() || fallbackPreview;
  const validation = validateHostedImageUrl(draftUrl || '');
  const normalizedCandidate = normalizeHostedImageUrl(draftUrl || '');
  const canAutoNormalize =
    Boolean(draftUrl.trim()) && normalizedCandidate !== draftUrl.trim();

  const applyUrl = (raw: string) => {
    const normalized = normalizeHostedImageUrl(raw);
    setDraftUrl(normalized);
    setUploadError(null);
    setLoadState('idle');
    setDimensions(null);
    onChange(normalized);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploadSuccess(null);
    setIsUploading(true);
    setUploadProgress(5);

    try {
      const hostedUrl = await uploadImageToFirebaseStorage(
        file,
        folder,
        (pct) => setUploadProgress(pct)
      );
      setDraftUrl(hostedUrl);
      setLoadState('idle');
      onChange(hostedUrl);
      setUploadSuccess('Uploaded online & synced!');
      window.setTimeout(() => setUploadSuccess(null), 3200);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please paste a direct https:// hosted image URL.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const previewFrameClass =
    previewShape === 'circle'
      ? 'w-16 h-16 rounded-full'
      : previewShape === 'square'
      ? 'w-16 h-16 rounded-xl'
      : 'w-28 h-16 rounded-xl';

  return (
    <div className="p-3.5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ImageIcon className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="text-xs font-bold text-white truncate">{label}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {validation.isOnlineHosted && loadState === 'loaded' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-3 h-3" />
              <span>Live Online{dimensions ? ` · ${dimensions}` : ''}</span>
            </span>
          )}
          {validation.isOnlineHosted && loadState === 'error' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/30">
              <AlertTriangle className="w-3 h-3" />
              <span>Failed to Load</span>
            </span>
          )}
          {onReset && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onReset();
              }}
              className="px-2 py-1 text-[10px] font-semibold bg-[#161B26] hover:bg-[#1E2430] text-slate-300 hover:text-white border border-[#262D3B] rounded-lg flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{resetLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Preview + Upload Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div
          className={`${previewFrameClass} overflow-hidden bg-slate-950 border border-[#262D3B] shrink-0 relative flex items-center justify-center`}
        >
          <img
            src={effectivePreview}
            alt={label}
            referrerPolicy="no-referrer"
            onLoad={(e) => {
              const img = e.currentTarget;
              setLoadState('loaded');
              if (img.naturalWidth && img.naturalHeight) {
                setDimensions(`${img.naturalWidth}×${img.naturalHeight}`);
              }
            }}
            onError={() => {
              setLoadState('error');
              setDimensions(null);
            }}
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label
              className={`px-3 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 text-xs font-bold rounded-xl cursor-pointer inline-flex items-center gap-1.5 transition-all shadow-sm ${
                isUploading ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Uploading {uploadProgress}%</span>
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image Online</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
              />
            </label>

            {canAutoNormalize && (
              <button
                type="button"
                onClick={() => applyUrl(draftUrl)}
                className="px-2.5 py-2 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold rounded-xl inline-flex items-center gap-1 transition-colors"
              >
                <Wand2 className="w-3 h-3" />
                <span>Convert Direct Link</span>
              </button>
            )}
          </div>

          {isUploading && (
            <div className="w-full h-1.5 bg-[#171C27] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F97316] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}

          {helperText && !uploadError && !uploadSuccess && (
            <p className="text-[11px] text-slate-400 leading-snug">{helperText}</p>
          )}
        </div>
      </div>

      {/* Direct Online Hosted URL Input */}
      <div className="relative">
        <Link2 className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={draftUrl}
          onChange={(e) => {
            const raw = e.target.value;
            const normalized = normalizeHostedImageUrl(raw);
            setDraftUrl(normalized);
            setUploadError(null);
            setLoadState('idle');
            setDimensions(null);
            onChange(normalized);
          }}
          onBlur={() => {
            if (canAutoNormalize) applyUrl(draftUrl);
          }}
          placeholder={placeholder}
          className="w-full pl-8 pr-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-orange-500"
        />
      </div>

      {/* Status Messages */}
      {uploadSuccess && (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{uploadSuccess}</span>
        </div>
      )}

      {(uploadError || (!validation.valid && draftUrl.trim()) || (validation.valid && validation.reason)) && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] flex items-start gap-2 leading-snug">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
          <span>{uploadError || validation.reason}</span>
        </div>
      )}

      {loadState === 'error' && draftUrl.trim() && (
        <p className="text-[11px] text-rose-400 leading-snug">
          Preview could not load this URL. Make sure it is a direct public image URL ending in .jpg/.png/.webp or a public Google Drive / ImgBB link.
        </p>
      )}
    </div>
  );
};

interface OnlineGalleryManagerProps {
  images: string[];
  primaryThumbnail: string;
  onChangeImages: (nextImages: string[]) => void;
  onSetPrimary: (url: string) => void;
}

export const OnlineGalleryManager: React.FC<OnlineGalleryManagerProps> = ({
  images,
  primaryThumbnail,
  onChangeImages,
  onSetPrimary,
}) => {
  const [newUrlInput, setNewUrlInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const uniqueImages = Array.from(
    new Set([primaryThumbnail, ...images].map((u) => u.trim()).filter(Boolean))
  );

  const handleAddUrl = () => {
    setErrorMsg(null);
    const normalized = normalizeHostedImageUrl(newUrlInput);
    const check = validateHostedImageUrl(normalized);
    if (!check.valid) {
      setErrorMsg(check.reason || 'Please paste a valid https:// image URL.');
      return;
    }
    if (!uniqueImages.includes(normalized)) {
      onChangeImages([...uniqueImages, normalized]);
    }
    setNewUrlInput('');
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setErrorMsg(null);
    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files.slice(0, 5)) {
        const url = await uploadImageToFirebaseStorage(file, 'products');
        uploadedUrls.push(url);
      }
      const merged = Array.from(new Set([...uniqueImages, ...uploadedUrls])).slice(0, 12);
      onChangeImages(merged);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gallery upload failed. Paste an https:// image URL instead.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = (urlToRemove: string) => {
    const remaining = uniqueImages.filter((u) => u !== urlToRemove);
    onChangeImages(remaining);
    if (urlToRemove === primaryThumbnail && remaining.length > 0) {
      onSetPrimary(remaining[0]);
    }
  };

  return (
    <div className="p-3.5 bg-[#0D1017] rounded-2xl border border-[#1E2430] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-white block">
            Product Gallery Images ({uniqueImages.length}/12)
          </span>
          <span className="text-[11px] text-slate-400">
            Add multiple online-hosted angles for the product detail gallery
          </span>
        </div>

        <label
          className={`px-3 py-1.5 bg-[#161B26] hover:bg-[#1E2430] border border-[#262D3B] text-white text-[11px] font-semibold rounded-xl cursor-pointer inline-flex items-center gap-1.5 ${
            isUploading ? 'opacity-60 pointer-events-none' : ''
          }`}
        >
          {isUploading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-400" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5 text-orange-400" />
              <span>Upload Gallery Photo</span>
            </>
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUploadGalleryFiles}
            disabled={isUploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Add Hosted URL Row */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newUrlInput}
          onChange={(e) => setNewUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Paste extra https:// image URL and click Add..."
          className="flex-1 px-3 py-2 bg-[#12161F] border border-[#1E2430] rounded-xl text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-orange-500"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-3 py-2 bg-[#F97316] hover:bg-[#EA580C] text-slate-950 font-bold text-xs rounded-xl inline-flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Gallery Grid */}
      {uniqueImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {uniqueImages.map((imgUrl, idx) => {
            const isMain = imgUrl === primaryThumbnail;
            return (
              <div
                key={`${imgUrl}-${idx}`}
                className={`relative rounded-xl overflow-hidden border bg-slate-950 group ${
                  isMain ? 'border-[#F97316]' : 'border-[#262D3B]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={imgUrl}
                    alt={`Gallery ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-1.5 flex items-center justify-between gap-1 bg-[#12161F]/95 border-t border-[#1E2430]">
                  <button
                    type="button"
                    onClick={() => onSetPrimary(imgUrl)}
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-1 ${
                      isMain
                        ? 'bg-[#F97316]/20 text-orange-300'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title="Use as main thumbnail"
                  >
                    <Star className={`w-2.5 h-2.5 ${isMain ? 'fill-orange-400' : ''}`} />
                    <span>{isMain ? 'Main' : 'Set Main'}</span>
                  </button>
                  {uniqueImages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemove(imgUrl)}
                      className="p-1 text-slate-400 hover:text-rose-400"
                      title="Remove image"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
