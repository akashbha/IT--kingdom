import React, { useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Check,
  AlertCircle,
  ExternalLink,
  Upload,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  Sparkles,
} from 'lucide-react';

export interface ImageInsertData {
  url: string;
  alt: string;
  caption?: string;
  alignment: 'left' | 'center' | 'right' | 'full';
}

interface BlogImagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (data: ImageInsertData) => void;
  title?: string;
  defaultAlt?: string;
  isCoverImage?: boolean;
}

// Curated high-resolution IT Kingdom hardware & diagnostic images
const PRESET_GALLERY: Array<{
  name: string;
  category: string;
  url: string;
  alt: string;
  description: string;
}> = [
  {
    name: 'Micro-soldering & Chip Repair',
    category: 'Diagnostics',
    url: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Micro-soldering inspection under diagnostic microscope at IT Kingdom bench',
    description: 'Precision chip-level board rework under stereo microscope.',
  },
  {
    name: 'Laptop Logic Board Architecture',
    category: 'Motherboards',
    url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    alt: 'High-density motherboard PCB components and power rail circuitry',
    description: 'Multilayer PCB power management ICs and bus lines.',
  },
  {
    name: 'Display Panel Assembly',
    category: 'Screens',
    url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&q=80',
    alt: 'Laptop IPS display calibration and bezel assembly',
    description: 'Crisp IPS/OLED screen replacement with hinge alignment.',
  },
  {
    name: 'Thermal Heatsink & Fan Servicing',
    category: 'Cooling',
    url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=1200&q=80',
    alt: 'High-thermal conductivity copper heat pipes and dual blower fans',
    description: 'High-grade thermal compound repasting and heatsink de-dusting.',
  },
  {
    name: 'Cleanroom Diagnostic Bench',
    category: 'Overhaul',
    url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Engineers working on hardware diagnostics in clean testing facility',
    description: 'Static-free ESD workstation for deep component testing.',
  },
  {
    name: 'Enterprise Workstation & Rig Build',
    category: 'Workstations',
    url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80',
    alt: 'High-performance workstation tower with liquid cooling and GPU array',
    description: 'Custom assembled enterprise workstations and servers.',
  },
];

export const BlogImagePickerModal: React.FC<BlogImagePickerModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  title = 'Insert Article Image',
  defaultAlt = '',
  isCoverImage = false,
}) => {
  const [activeTab, setActiveTab] = useState<'url' | 'presets' | 'upload'>('url');
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState(defaultAlt);
  const [caption, setCaption] = useState('');
  const [alignment, setAlignment] = useState<'left' | 'center' | 'right' | 'full'>('center');
  const [previewError, setPreviewError] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [localFilePreview, setLocalFilePreview] = useState<string | null>(null);
  const [localFileInfo, setLocalFileInfo] = useState<{ name: string; size: string; type: string } | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: typeof PRESET_GALLERY[0]) => {
    setUrl(preset.url);
    if (!alt) setAlt(preset.alt);
    setPreviewError(false);
    setActiveTab('url');
  };

  const handleLocalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadWarning(null);

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setUploadWarning('Unsupported format. Please select WebP, JPEG, PNG, or SVG.');
      return;
    }

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadWarning('File is larger than 5MB. Please compress or optimize the image before upload.');
      return;
    }

    const sizeStr = (file.size / 1024).toFixed(1) + ' KB';
    setLocalFileInfo({ name: file.name, size: sizeStr, type: file.type });

    // Create object URL for local preview
    const objectUrl = URL.createObjectURL(file);
    setLocalFilePreview(objectUrl);
    if (!alt) setAlt(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUrl = url.trim();

    if (!finalUrl) {
      alert('Please provide an image URL or choose a preset from the gallery.');
      return;
    }

    if (!finalUrl.startsWith('https://') && !finalUrl.startsWith('http://') && !finalUrl.startsWith('/')) {
      alert('Image URL must start with https://, http://, or /');
      return;
    }

    onSelectImage({
      url: finalUrl,
      alt: alt.trim() || 'IT Kingdom technical visual',
      caption: caption.trim() || undefined,
      alignment,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1e2d42] flex items-center justify-between bg-slate-50/70 dark:bg-[#142034]">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shrink-0">
              <ImageIcon className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0b1c30] dark:text-white tracking-tight">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isCoverImage
                  ? 'Set the high-resolution cover photo displayed on blog index and social cards.'
                  : 'Add inline photos, schematics, or diagnostic photos with responsive scaling.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#18263e] transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 pt-3 border-b border-slate-100 dark:border-[#1e2d42] flex items-center gap-2 bg-white dark:bg-[#111a2c]">
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === 'url'
                ? 'border-[#0059bb] dark:border-blue-400 text-[#0059bb] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Direct HTTPS URL
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('presets')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'presets'
                ? 'border-[#0059bb] dark:border-blue-400 text-[#0059bb] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="size-3.5 text-amber-500" />
            <span>IT Kingdom Media Gallery</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 cursor-pointer ${
              activeTab === 'upload'
                ? 'border-[#0059bb] dark:border-blue-400 text-[#0059bb] dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Local File Validator
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {activeTab === 'url' && (
            <form id="image-insert-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase font-bold text-slate-500 tracking-wider mb-1.5">
                  Image Source URL (HTTPS) *
                </label>
                <div className="relative">
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setPreviewError(false);
                    }}
                    placeholder="https://example.com/assets/motherboard-repair.webp"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3.5 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                  />
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                  Supports any secure image hosted on Google Drive, AWS S3, Cloudinary, Imgur, or IT Kingdom CDN.
                </p>
              </div>

              {/* Live Preview */}
              {url && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-between">
                    <span>Live Image Preview</span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      <span>Open link</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                  <div className="w-full h-44 rounded-2xl bg-slate-100 dark:bg-[#0b111e] border border-slate-200 dark:border-[#1e2d42] overflow-hidden flex items-center justify-center relative">
                    {previewError ? (
                      <div className="text-center p-4 text-rose-600 dark:text-rose-400 flex flex-col items-center gap-1.5">
                        <AlertCircle className="size-5" />
                        <span className="font-semibold text-xs">Could not load preview</span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          Verify the URL points directly to an image file or permits hotlinking.
                        </span>
                      </div>
                    ) : (
                      <img
                        src={url}
                        alt="Preview"
                        onError={() => setPreviewError(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Alt Text (Accessibility &amp; SEO) *
                  </label>
                  <input
                    type="text"
                    required
                    value={alt}
                    onChange={(e) => setAlt(e.target.value)}
                    placeholder="e.g. Dell XPS motherboard diagnostic under thermal camera"
                    className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                  />
                </div>

                {!isCoverImage && (
                  <div>
                    <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                      Caption (Optional)
                    </label>
                    <input
                      type="text"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="e.g. Figure 1: Measuring VCORE rail voltage"
                      className="w-full bg-slate-50/80 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#0b111e]"
                    />
                  </div>
                )}
              </div>

              {!isCoverImage && (
                <div>
                  <label className="block text-[11px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider mb-1.5">
                    Image Alignment
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'center', label: 'Centered', icon: AlignCenter },
                      { id: 'full', label: 'Full Width', icon: Maximize2 },
                      { id: 'left', label: 'Wrap Left', icon: AlignLeft },
                      { id: 'right', label: 'Wrap Right', icon: AlignRight },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = alignment === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setAlignment(item.id as any)}
                          className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 font-semibold text-[11px] transition-all cursor-pointer ${
                            active
                              ? 'bg-blue-50 dark:bg-blue-950/50 border-[#0059bb] dark:border-blue-500 text-[#0059bb] dark:text-blue-400 shadow-xs'
                              : 'bg-white dark:bg-[#152238] border-slate-200 dark:border-[#1e2d42] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1a2d48]'
                          }`}
                        >
                          <Icon className="size-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </form>
          )}

          {activeTab === 'presets' && (
            <div className="space-y-3">
              <p className="text-slate-500 dark:text-slate-400 text-xs">
                Select from pre-optimized, licensed IT Kingdom technical photography to add instant visual polish to hardware tutorials.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRESET_GALLERY.map((p, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleApplyPreset(p)}
                    className="p-3 rounded-2xl bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] hover:border-[#0059bb] dark:hover:border-blue-500 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col gap-2"
                  >
                    <div className="w-full h-32 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
                      <img
                        src={p.url}
                        alt={p.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                        {p.category}
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-[#0b1c30] dark:text-white text-xs group-hover:text-[#0059bb] dark:group-hover:text-blue-400 transition-colors">
                        {p.name}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                        {p.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/50 text-xs text-[#004ca0] dark:text-blue-300 space-y-1.5">
                <div className="font-bold flex items-center gap-1.5">
                  <Sparkles className="size-4 text-[#0059bb] dark:text-blue-400" />
                  <span>Google Sheets Architecture Protection</span>
                </div>
                <p className="text-[11px] leading-relaxed text-blue-900/80 dark:text-blue-200/80">
                  Google Sheets limits individual cells to 50,000 characters. To keep your database fast and reliable, images are stored via stable HTTPS URLs rather than bloating rows with raw base64 data.
                </p>
              </div>

              <div className="border-2 border-dashed border-slate-200 dark:border-[#223552] hover:border-[#0059bb] dark:hover:border-blue-500 rounded-2xl p-6 text-center space-y-2 bg-slate-50/50 dark:bg-[#0b111e] transition-colors">
                <input
                  type="file"
                  id="local-file-picker"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLocalFileSelect}
                  className="hidden"
                />
                <label
                  htmlFor="local-file-picker"
                  className="cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div className="size-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-400 flex items-center justify-center shadow-xs">
                    <Upload className="size-6" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-[#0b1c30] dark:text-white hover:underline">
                      Click to inspect local image file
                    </span>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Supports WebP, JPEG, PNG, SVG (Max 5MB)
                    </p>
                  </div>
                </label>
              </div>

              {uploadWarning && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{uploadWarning}</span>
                </div>
              )}

              {localFileInfo && localFilePreview && (
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#152238] border border-slate-200 dark:border-[#1e2d42] shadow-xs space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={localFilePreview}
                      alt="Local preview"
                      className="size-14 rounded-xl object-cover border border-slate-200 dark:border-[#223552]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-[#0b1c30] dark:text-white text-xs truncate">
                        {localFileInfo.name}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        {localFileInfo.size} · {localFileInfo.type}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                        <Check className="size-3" />
                        <span>Validated &amp; ready for hosting</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-[#0f172a] p-2.5 rounded-xl border border-slate-200 dark:border-[#1e2d42]">
                    💡 <strong>Recommended workflow:</strong> Upload this photo to your official IT Kingdom Google Drive folder or Cloudinary, right-click &quot;Copy image address&quot;, and paste it into the <strong>Direct HTTPS URL</strong> tab above.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-[#1e2d42] bg-slate-50/70 dark:bg-[#142034] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white dark:bg-[#18263e] border border-slate-200 dark:border-[#223552] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#203452] text-xs font-semibold cursor-pointer transition-colors"
          >
            Cancel
          </button>

          {activeTab === 'url' ? (
            <button
              type="submit"
              form="image-insert-form"
              className="px-5 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white font-bold text-xs shadow-xs cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <Check className="size-4" />
              <span>{isCoverImage ? 'Use as Cover Image' : 'Insert into Article'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004ca0] text-white font-bold text-xs cursor-pointer transition-colors"
            >
              Enter URL
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
