import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageSquareQuote,
  Star,
  Search,
  ExternalLink,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Filter,
  ShieldCheck,
  ShieldAlert,
  ArrowUpDown,
  Calendar,
  Lock,
  RefreshCw,
  Trash2,
  Edit3,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
  Check,
  X,
  FileText,
  MapPin,
  Clock,
  Settings,
} from 'lucide-react';
import type { GoogleReviewItem, GoogleSyncSettings } from '../../types';
import {
  adminListReviews,
  adminSaveReview,
  adminDeleteReview,
  adminReorderReviews,
  adminGetReviewSettings,
  adminSaveReviewSettings,
} from '../../services/sheetService';

const ITK_GOOGLE_MAPS_LISTING_URL =
  'https://www.google.com/maps/place/IT+Kingdom+-+Laptop+Service/@12.9258936,77.4832306,17z/data=!4m8!3m7!1s0x3bae3f453e7b63eb:0x7b462bdf8a2fb375!8m2!3d12.9258884!4d77.4858055!9m1!1b1!16s%2Fg%2F11jx5qnwfq';

export interface GoogleReviewsManagerProps {
  sessionToken: string;
  onErrorBanner?: (msg: string) => void;
  onSuccessBanner?: (msg: string) => void;
}

export const GoogleReviewsManager: React.FC<GoogleReviewsManagerProps> = ({
  sessionToken,
  onErrorBanner,
  onSuccessBanner,
}) => {
  // Reviews state
  const [reviews, setReviews] = useState<GoogleReviewItem[]>([]);
  const [stats, setStats] = useState({ total: 0, verified: 0, featured: 0, published: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [actionInProgress, setActionInProgress] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'hidden' | 'archived'>('all');
  const [filterVerifiedOnly, setFilterVerifiedOnly] = useState(false);
  const [filterFeaturedOnly, setFilterFeaturedOnly] = useState(false);

  // Modal / Editor state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [editingReview, setEditingReview] = useState<Partial<GoogleReviewItem> | null>(null);

  // Future Google API Sync panel state
  const [isSyncSettingsOpen, setIsSyncSettingsOpen] = useState(false);
  const [syncSettings, setSyncSettings] = useState<GoogleSyncSettings | null>(null);
  const [listingUrlInput, setListingUrlInput] = useState(ITK_GOOGLE_MAPS_LISTING_URL);
  const [placeIdInput, setPlaceIdInput] = useState('ChIJ62N7PkU_rjsRdfMvir0rRns');

  // Load reviews on mount
  useEffect(() => {
    loadReviews();
    loadSyncSettings();
  }, [sessionToken]);

  const loadReviews = async () => {
    setIsLoading(true);
    setFeedbackMsg(null);
    try {
      const res = await adminListReviews(sessionToken);
      if (res.ok) {
        setReviews(res.reviews);
        setStats(res.stats);
      } else {
        const err = res.error || 'Failed to load reviews from Google Sheets';
        setFeedbackMsg({ type: 'error', text: err });
        onErrorBanner?.(err);
      }
    } catch (err: any) {
      const msg = err?.message || 'Network error while fetching reviews';
      setFeedbackMsg({ type: 'error', text: msg });
      onErrorBanner?.(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSyncSettings = async () => {
    try {
      const data = await adminGetReviewSettings(sessionToken);
      setSyncSettings(data);
      if (data.listingUrl) setListingUrlInput(data.listingUrl);
      if (data.placeId) setPlaceIdInput(data.placeId);
    } catch (err) {
      console.warn('Could not load Google sync settings:', err);
    }
  };

  // Open modal for new review
  const handleOpenAddReview = () => {
    setEditingReview({
      reviewerName: '',
      reviewText: '',
      rating: 5,
      reviewDate: new Date().toISOString().slice(0, 10),
      reviewUrl: '',
      source: 'manual_verified',
      verificationStatus: 'unverified',
      isFeatured: false,
      displayOrder: (reviews.filter((r) => r.isFeatured).length || 0) + 1,
      status: 'hidden',
      internalNotes: '',
    });
    setActiveTab('edit');
    setIsModalOpen(true);
  };

  // Open modal to edit existing review
  const handleOpenEditReview = (r: GoogleReviewItem) => {
    setEditingReview({ ...r });
    setActiveTab('edit');
    setIsModalOpen(true);
  };

  // Save review form
  const handleSaveReview = async () => {
    if (!editingReview) return;

    // Required validation
    if (!editingReview.reviewerName || editingReview.reviewerName.trim().length < 2) {
      setFeedbackMsg({ type: 'error', text: 'Please provide a valid Reviewer Display Name (min 2 characters).' });
      return;
    }
    if (!editingReview.reviewText || editingReview.reviewText.trim().length < 5) {
      setFeedbackMsg({ type: 'error', text: 'Please enter the authentic review text as posted on Google (min 5 characters).' });
      return;
    }

    // STRICT BUSINESS INTEGRITY ENFORCEMENT:
    // Only publish a review after an admin has verified it against the original Google Maps listing!
    if (editingReview.status === 'published' && editingReview.verificationStatus !== 'verified') {
      setFeedbackMsg({
        type: 'error',
        text: 'A review cannot be published until it has been marked as verified against the original Google Maps listing.',
      });
      return;
    }

    setActionInProgress(true);
    setFeedbackMsg(null);

    try {
      const res = await adminSaveReview(sessionToken, editingReview);
      if (res.ok) {
        setIsModalOpen(false);
        setEditingReview(null);
        setFeedbackMsg({ type: 'success', text: 'Review saved and persisted to Google Sheets successfully.' });
        onSuccessBanner?.('Review saved and updated in Google Sheets.');
        await loadReviews();
      } else {
        const err = res.message || res.error || 'Failed to save review.';
        setFeedbackMsg({ type: 'error', text: err });
        onErrorBanner?.(err);
      }
    } catch (err: any) {
      const msg = err?.message || 'Error occurred while saving review.';
      setFeedbackMsg({ type: 'error', text: msg });
      onErrorBanner?.(msg);
    } finally {
      setActionInProgress(false);
    }
  };

  // One-click quick toggle verification
  const handleToggleVerification = async (r: GoogleReviewItem) => {
    const newStatus = r.verificationStatus === 'verified' ? 'unverified' : 'verified';
    // If un-verifying a published review, demote it to hidden
    const newPubStatus = newStatus === 'unverified' && r.status === 'published' ? 'hidden' : r.status;

    setActionInProgress(true);
    try {
      const res = await adminSaveReview(sessionToken, {
        ...r,
        verificationStatus: newStatus,
        status: newPubStatus,
      });
      if (res.ok) {
        setFeedbackMsg({
          type: 'success',
          text: `Review marked as ${newStatus}.${newPubStatus !== r.status ? ' Unverified reviews are hidden from the public website.' : ''}`,
        });
        await loadReviews();
      } else {
        setFeedbackMsg({ type: 'error', text: res.message || res.error || 'Failed to update verification status.' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error updating verification status.' });
    } finally {
      setActionInProgress(false);
    }
  };

  // One-click quick toggle publish / hide
  const handleTogglePublish = async (r: GoogleReviewItem) => {
    if (r.status !== 'published' && r.verificationStatus !== 'verified') {
      setFeedbackMsg({
        type: 'error',
        text: 'Cannot publish review: You must verify this review against the Google Maps listing first.',
      });
      return;
    }

    const newPubStatus = r.status === 'published' ? 'hidden' : 'published';
    setActionInProgress(true);
    try {
      const res = await adminSaveReview(sessionToken, {
        ...r,
        status: newPubStatus,
      });
      if (res.ok) {
        setFeedbackMsg({
          type: 'success',
          text: newPubStatus === 'published' ? 'Review published to public homepage.' : 'Review hidden from public homepage.',
        });
        await loadReviews();
      } else {
        setFeedbackMsg({ type: 'error', text: res.message || res.error || 'Failed to update publication status.' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error updating publication status.' });
    } finally {
      setActionInProgress(false);
    }
  };

  // One-click quick toggle featured
  const handleToggleFeatured = async (r: GoogleReviewItem) => {
    const newFeatured = !r.isFeatured;
    const currentFeaturedCount = reviews.filter((item) => item.isFeatured && item.id !== r.id).length;
    const newOrder = newFeatured ? currentFeaturedCount + 1 : 999;

    setActionInProgress(true);
    try {
      const res = await adminSaveReview(sessionToken, {
        ...r,
        isFeatured: newFeatured,
        displayOrder: newOrder,
      });
      if (res.ok) {
        setFeedbackMsg({
          type: 'success',
          text: newFeatured ? 'Review added to featured showcase (Top 4).' : 'Review removed from featured showcase.',
        });
        await loadReviews();
      } else {
        setFeedbackMsg({ type: 'error', text: res.message || res.error || 'Failed to update featured status.' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error updating featured status.' });
    } finally {
      setActionInProgress(false);
    }
  };

  // Delete review
  const handleDeleteReview = async (r: GoogleReviewItem) => {
    if (!window.confirm(`Permanently remove review by "${r.reviewerName}" from Google Sheets?`)) {
      return;
    }

    setActionInProgress(true);
    try {
      const res = await adminDeleteReview(sessionToken, r.id, r.row);
      if (res.ok) {
        setFeedbackMsg({ type: 'success', text: 'Review permanently deleted.' });
        await loadReviews();
      } else {
        setFeedbackMsg({ type: 'error', text: res.error || 'Failed to delete review.' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error deleting review.' });
    } finally {
      setActionInProgress(false);
    }
  };

  // Reorder featured reviews (move up or down)
  const handleMoveOrder = async (reviewId: string, direction: 'up' | 'down') => {
    const featured = reviews.filter((r) => r.isFeatured).sort((a, b) => a.displayOrder - b.displayOrder);
    const index = featured.findIndex((r) => r.id === reviewId);
    if (index < 0) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === featured.length - 1) return;

    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    const current = featured[index];
    const target = featured[swapIndex];

    const updatedItems = [
      { id: current.id, displayOrder: target.displayOrder, isFeatured: true },
      { id: target.id, displayOrder: current.displayOrder, isFeatured: true },
    ];

    setActionInProgress(true);
    try {
      const res = await adminReorderReviews(sessionToken, updatedItems);
      if (res.ok) {
        await loadReviews();
      }
    } catch (err) {
      console.error('Error reordering reviews:', err);
    } finally {
      setActionInProgress(false);
    }
  };

  // Save Google API sync settings
  const handleSaveSyncSettings = async () => {
    setActionInProgress(true);
    try {
      const res = await adminSaveReviewSettings(sessionToken, {
        listingUrl: listingUrlInput,
        placeId: placeIdInput,
      });
      if (res.ok) {
        setFeedbackMsg({ type: 'success', text: 'Google listing settings saved.' });
        loadSyncSettings();
      } else {
        setFeedbackMsg({ type: 'error', text: 'Failed to save Google settings.' });
      }
    } catch (err: any) {
      setFeedbackMsg({ type: 'error', text: err?.message || 'Error saving settings.' });
    } finally {
      setActionInProgress(false);
    }
  };

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.reviewerName.toLowerCase().includes(q) ||
        r.reviewText.toLowerCase().includes(q) ||
        (r.internalNotes || '').toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (filterStatus !== 'all' && r.status !== filterStatus) return false;
      if (filterVerifiedOnly && r.verificationStatus !== 'verified') return false;
      if (filterFeaturedOnly && !r.isFeatured) return false;

      return true;
    });
  }, [reviews, searchQuery, filterStatus, filterVerifiedOnly, filterFeaturedOnly]);

  const featuredReviews = useMemo(() => {
    return reviews.filter((r) => r.isFeatured).sort((a, b) => a.displayOrder - b.displayOrder);
  }, [reviews]);

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl flex items-start gap-3 border text-sm transition-all animate-in fade-in duration-200 ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
          ) : (
            <AlertCircle className="size-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          )}
          <div className="flex-1 font-medium">{feedbackMsg.text}</div>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Main Header Card */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/20">
              <MessageSquareQuote className="size-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                  Google Reviews Manager
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 uppercase tracking-wider">
                  Manual First
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verify authentic customer feedback from Google Maps, curate the top 4 featured showcase, and persist directly to Google Sheets.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Open Google Maps Listing */}
            <a
              href={ITK_GOOGLE_MAPS_LISTING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
              title="Open Google Maps listing to cross-check authentic reviews"
            >
              <MapPin className="size-3.5 text-rose-500" />
              <span>Google Maps Listing</span>
              <ExternalLink className="size-3 text-slate-400 ml-0.5" />
            </a>

            {/* Refresh */}
            <button
              onClick={loadReviews}
              disabled={isLoading || actionInProgress}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors border border-slate-200 dark:border-slate-700 disabled:opacity-50 cursor-pointer"
              title="Refresh from Google Sheets"
            >
              <RefreshCw className={`size-4 ${isLoading ? 'animate-spin text-[#0059bb] dark:text-blue-400' : ''}`} />
            </button>

            {/* Add Review Button */}
            <button
              onClick={handleOpenAddReview}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#0059bb] hover:bg-[#004ca0] text-white shadow-xs transition-all cursor-pointer"
            >
              <Plus className="size-4" />
              <span>Add Review Manually</span>
            </button>
          </div>
        </div>

        {/* Telemetry KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Total Reviews</span>
            <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100">{stats.total}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-between">
            <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
              <ShieldCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Verified</span>
            </span>
            <span className="font-mono font-bold text-sm text-emerald-800 dark:text-emerald-300">{stats.verified}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/60 flex items-center justify-between">
            <span className="text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1">
              <Star className="size-3.5 text-amber-500 fill-amber-500" />
              <span>Featured (Top 4)</span>
            </span>
            <span className="font-mono font-bold text-sm text-amber-800 dark:text-amber-300">{stats.featured} / 4</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/60 flex items-center justify-between">
            <span className="text-blue-700 dark:text-blue-400 font-medium flex items-center gap-1">
              <Eye className="size-3.5 text-blue-600 dark:text-blue-400" />
              <span>Live on Site</span>
            </span>
            <span className="font-mono font-bold text-sm text-blue-800 dark:text-blue-300">{stats.published}</span>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="pt-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reviews by customer name, review excerpt, or internal notes..."
              className="w-full bg-slate-50/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#0059bb] focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Status */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  filterStatus === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('published')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  filterStatus === 'published' ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Published
              </button>
              <button
                onClick={() => setFilterStatus('hidden')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  filterStatus === 'hidden' ? 'bg-white dark:bg-slate-700 text-amber-700 dark:text-amber-400 shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Hidden
              </button>
              <button
                onClick={() => setFilterStatus('archived')}
                className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  filterStatus === 'archived' ? 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Archived
              </button>
            </div>

            {/* Verified Only Pill */}
            <button
              onClick={() => setFilterVerifiedOnly(!filterVerifiedOnly)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                filterVerifiedOnly
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <ShieldCheck className={`size-3.5 ${filterVerifiedOnly ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
              <span>Verified Only</span>
            </button>

            {/* Featured Only Pill */}
            <button
              onClick={() => setFilterFeaturedOnly(!filterFeaturedOnly)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                filterFeaturedOnly
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <Star className={`size-3.5 ${filterFeaturedOnly ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              <span>Featured Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Featured Showcase Quick Strip */}
      <div className="bg-gradient-to-r from-amber-50/70 to-orange-50/70 dark:from-amber-950/20 dark:to-orange-950/20 border border-amber-200/80 dark:border-amber-900/60 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider">
              Homepage Featured Showcase ({featuredReviews.length} / 4 Selected)
            </h3>
          </div>
          <span className="text-[11px] text-amber-800 dark:text-amber-300/80">
            These top verified reviews appear prominently on the public IT Kingdom homepage.
          </span>
        </div>

        {featuredReviews.length === 0 ? (
          <div className="p-4 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-dashed border-amber-300 dark:border-amber-800 text-center text-xs text-amber-800 dark:text-amber-300">
            No reviews currently marked as Featured. Click the star icon on any verified review to add it to the homepage showcase.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {featuredReviews.map((r, idx) => (
              <div
                key={r.id}
                className="bg-white dark:bg-slate-900 rounded-xl p-3.5 border border-amber-200 dark:border-amber-900/60 shadow-xs flex flex-col justify-between space-y-2 relative group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 font-bold font-mono text-[10px]">
                      Slot #{r.displayOrder}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveOrder(r.id, 'up')}
                        disabled={idx === 0 || actionInProgress}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30 cursor-pointer"
                        title="Move Left / Up"
                      >
                        <ChevronUp className="size-3" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(r.id, 'down')}
                        disabled={idx === featuredReviews.length - 1 || actionInProgress}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30 cursor-pointer"
                        title="Move Right / Down"
                      >
                        <ChevronDown className="size-3" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">{r.reviewerName}</h4>
                  <div className="flex items-center gap-0.5 my-1">
                    {Array.from({ length: r.rating || 5 }).map((_, i) => (
                      <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    "{r.reviewText}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px]">
                  <span
                    className={`font-semibold ${
                      r.status === 'published' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    ● {r.status}
                  </span>
                  <button
                    onClick={() => handleToggleFeatured(r)}
                    className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews Registry Table */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Reviews Registry</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing {filteredReviews.length} of {reviews.length} reviews
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 flex flex-col items-center gap-3">
            <RefreshCw className="size-6 animate-spin text-[#0059bb] dark:text-blue-400" />
            <span>Loading reviews from Google Sheets database...</span>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 space-y-3">
            <MessageSquareQuote className="size-8 mx-auto text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">No reviews found matching criteria.</p>
            <p className="text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
              Add genuine customer reviews from your Google Maps listing to feature them on the website.
            </p>
            <button
              onClick={handleOpenAddReview}
              className="px-4 py-2 bg-[#0059bb] text-white rounded-xl font-bold text-xs hover:bg-[#004ba0] transition-colors cursor-pointer"
            >
              Add First Review
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Reviewer</th>
                  <th className="py-3 px-4">Rating &amp; Review Text</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Showcase</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredReviews.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors group">
                    {/* Reviewer */}
                    <td className="py-3.5 px-4 align-top">
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-full bg-gradient-to-tr from-[#0059bb] to-[#2563eb] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                          {r.reviewerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-slate-100 leading-tight flex items-center gap-1.5">
                            <span>{r.reviewerName}</span>
                            {r.reviewUrl && (
                              <a
                                href={r.reviewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400"
                                title="Open original review URL"
                              >
                                <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                          <span className="font-mono text-[10px] text-slate-400 block mt-0.5">
                            {r.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Rating & Text */}
                    <td className="py-3.5 px-4 align-top max-w-md">
                      <div className="space-y-1">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: r.rating || 5 }).map((_, i) => (
                            <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
                          ))}
                          <span className="ml-1 text-[11px] font-bold text-slate-700 dark:text-slate-300">{r.rating}.0</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs line-clamp-3">
                          "{r.reviewText}"
                        </p>
                        {r.internalNotes && (
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-100/70 dark:bg-slate-800 px-2 py-1 rounded-md inline-flex items-center gap-1 mt-1 border border-slate-200/50 dark:border-slate-700">
                            <Lock className="size-2.5 text-slate-400" />
                            <span className="italic truncate max-w-xs">{r.internalNotes}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap text-slate-500 dark:text-slate-400 text-[11px]">
                      <div className="flex items-center gap-1">
                        <Calendar className="size-3 text-slate-400" />
                        <span>{r.reviewDate || '—'}</span>
                      </div>
                    </td>

                    {/* Verification Status */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <button
                        onClick={() => handleToggleVerification(r)}
                        disabled={actionInProgress}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          r.verificationStatus === 'verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/40'
                        }`}
                        title="Click to toggle verification status"
                      >
                        {r.verificationStatus === 'verified' ? (
                          <>
                            <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Verified</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="size-3 text-rose-600 dark:text-rose-400" />
                            <span>Unverified</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Showcase / Featured */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <button
                        onClick={() => handleToggleFeatured(r)}
                        disabled={actionInProgress}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          r.isFeatured
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                        title="Toggle featured status"
                      >
                        <Star className={`size-3 ${r.isFeatured ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
                        <span>{r.isFeatured ? `Slot #${r.displayOrder}` : 'Standard'}</span>
                      </button>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 align-top whitespace-nowrap">
                      <button
                        onClick={() => handleTogglePublish(r)}
                        disabled={actionInProgress}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          r.status === 'published'
                            ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40'
                            : r.status === 'hidden'
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                        title="Click to toggle between published and hidden"
                      >
                        {r.status === 'published' ? (
                          <>
                            <Eye className="size-3 text-blue-600 dark:text-blue-400" />
                            <span>Published</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="size-3 text-amber-600 dark:text-amber-400" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEditReview(r)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-blue-400 transition-colors cursor-pointer"
                          title="Edit Review"
                        >
                          <Edit3 className="size-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReview(r)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          title="Delete Review"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Future Google Automatic Synchronization Accordion */}
      <div className="bg-white dark:bg-[#111a2c] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <button
          onClick={() => setIsSyncSettingsOpen(!isSyncSettingsOpen)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
              <Settings className="size-4 text-slate-600 dark:text-slate-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Automatic Synchronization (Future Google Business Integration)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure Google Places &amp; Business Profile API credentials once account permissions are granted.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold border border-amber-200 dark:border-amber-800">
              Not Configured
            </span>
            {isSyncSettingsOpen ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
          </div>
        </button>

        {isSyncSettingsOpen && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4 text-xs">
            {/* Status Notice Callout */}
            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-3">
              <Info className="size-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
              <div className="space-y-1">
                <p className="font-bold">
                  Automatic synchronization: Not configured — Google account access required.
                </p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300/80 leading-relaxed">
                  You currently manage reviews in <strong>Manual First Mode</strong>. Once the business owner grants access to the Google Business Profile or provisions a Google Cloud Places API key, automatic polling and sync can be activated without rebuilding this manager.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Google Maps Listing URL
                </label>
                <input
                  type="text"
                  value={listingUrlInput}
                  onChange={(e) => setListingUrlInput(e.target.value)}
                  placeholder="https://www.google.com/maps/place/..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Google Place ID
                </label>
                <input
                  type="text"
                  value={placeIdInput}
                  onChange={(e) => setPlaceIdInput(e.target.value)}
                  placeholder="e.g. ChIJ62N7PkU_rjsRdfMvir0rRns"
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-[11px]">
                <Clock className="size-3.5 text-slate-400" />
                <span>Last API Sync: Never (Manual Mode Active)</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Sync Now (Intentionally disabled with clear tooltip) */}
                <button
                  type="button"
                  disabled
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed flex items-center gap-1.5"
                  title="Automatic sync requires official Google API credentials"
                >
                  <RefreshCw className="size-3.5" />
                  <span>Sync Now (Account Required)</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSyncSettings}
                  disabled={actionInProgress}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0059bb] hover:bg-[#004ca0] text-white transition-colors cursor-pointer"
                >
                  Save Sync Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Review Edit / Create Modal */}
      {isModalOpen && editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#111a2c] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-[#111a2c] z-10">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                  <Star className="size-5 fill-amber-500 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                    {editingReview.id ? 'Edit Google Review' : 'Add Verified Google Review'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {editingReview.id ? `Record ID: ${editingReview.id}` : 'Manually input authentic review from Google Maps'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Mode Tabs */}
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setActiveTab('edit')}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'edit' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      activeTab === 'preview' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    Live Preview
                  </button>
                </div>

                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 flex-1">
              {activeTab === 'edit' ? (
                <>
                  {/* Reviewer Name & Star Rating */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-7">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Reviewer Display Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={editingReview.reviewerName || ''}
                        onChange={(e) =>
                          setEditingReview({ ...editingReview, reviewerName: e.target.value })
                        }
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Star Rating (1–5) <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-1 p-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() =>
                              setEditingReview({ ...editingReview, rating: starVal })
                            }
                            className="p-0.5 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star
                              className={`size-5 ${
                                starVal <= (editingReview.rating || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2">
                          {editingReview.rating || 5}.0 Stars
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Original Review Text */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Original Review Text <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      value={editingReview.reviewText || ''}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, reviewText: e.target.value })
                      }
                      placeholder="Paste the exact verbatim text as written by the customer on Google Maps..."
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:border-[#0059bb] leading-relaxed"
                    />
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                      Do not fabricate or rewrite review wording. Authenticity is required.
                    </p>
                  </div>

                  {/* Date & Review URL */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Review Date
                      </label>
                      <input
                        type="text"
                        value={editingReview.reviewDate || ''}
                        onChange={(e) =>
                          setEditingReview({ ...editingReview, reviewDate: e.target.value })
                        }
                        placeholder="e.g. 2024-03-15 or March 2024"
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Original Google Review URL (Optional)
                      </label>
                      <input
                        type="text"
                        value={editingReview.reviewUrl || ''}
                        onChange={(e) =>
                          setEditingReview({ ...editingReview, reviewUrl: e.target.value })
                        }
                        placeholder="https://maps.app.goo.gl/... or listing link"
                        className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                      />
                    </div>
                  </div>

                  {/* Verification & Publication Controls */}
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <ShieldCheck className="size-4 text-[#0059bb] dark:text-blue-400" />
                      <span>Verification &amp; Publication Workflow</span>
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Verification Switcher */}
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Verification Status
                        </label>
                        <select
                          value={editingReview.verificationStatus || 'unverified'}
                          onChange={(e) =>
                            setEditingReview({
                              ...editingReview,
                              verificationStatus: e.target.value as any,
                            })
                          }
                          className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold"
                        >
                          <option value="verified">Verified against Google Maps</option>
                          <option value="unverified">Unverified (Pending check)</option>
                        </select>
                      </div>

                      {/* Publication Status */}
                      <div>
                        <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Publication Status
                        </label>
                        <select
                          value={editingReview.status || 'hidden'}
                          onChange={(e) =>
                            setEditingReview({
                              ...editingReview,
                              status: e.target.value as any,
                            })
                          }
                          className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold"
                        >
                          <option value="published">Published (Live on Website)</option>
                          <option value="hidden">Hidden / Draft</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                    </div>

                    {/* Featured in Top 4 Showcase */}
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="featuredCheckbox"
                          checked={editingReview.isFeatured || false}
                          onChange={(e) =>
                            setEditingReview({
                              ...editingReview,
                              isFeatured: e.target.checked,
                            })
                          }
                          className="size-4 rounded text-[#0059bb] border-slate-300 dark:border-slate-700 focus:ring-[#0059bb]"
                        />
                        <label htmlFor="featuredCheckbox" className="text-xs font-bold text-slate-900 dark:text-slate-100 cursor-pointer">
                          Feature in Homepage Top 4 Showcase
                        </label>
                      </div>

                      {editingReview.isFeatured && (
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-medium">Display Slot:</span>
                          <input
                            type="number"
                            min={1}
                            max={4}
                            value={editingReview.displayOrder || 1}
                            onChange={(e) =>
                              setEditingReview({
                                ...editingReview,
                                displayOrder: parseInt(e.target.value) || 1,
                              })
                            }
                            className="w-14 p-1 text-center font-bold text-xs border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin Internal Notes */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                      <Lock className="size-3 text-slate-400" />
                      <span>Admin Internal Notes (Confidential — Never Displayed Publicly)</span>
                    </label>
                    <input
                      type="text"
                      value={editingReview.internalNotes || ''}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, internalNotes: e.target.value })
                      }
                      placeholder="e.g. Cross-checked with billing job REP-1024; client serviced on March 12"
                      className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 focus:outline-none focus:border-[#0059bb]"
                    />
                  </div>
                </>
              ) : (
                /* Live Preview Mode */
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-300 rounded-xl text-xs flex items-center gap-2 border border-blue-200 dark:border-blue-800">
                    <Eye className="size-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>
                      This is how this review card will render for customers on the public IT Kingdom homepage.
                    </span>
                  </div>

                  {/* Public Card Mockup */}
                  <div className="max-w-md mx-auto bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-md border border-[#d8e2ff] dark:border-slate-700 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gradient-to-tr from-[#0059bb] to-[#2563eb] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                          {(editingReview.reviewerName || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-tight">
                            {editingReview.reviewerName || 'Reviewer Name'}
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                            {editingReview.reviewerBadge || 'Verified Customer'}
                          </span>
                        </div>
                      </div>

                      {/* Google G / Badge */}
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#eff4ff] dark:bg-blue-950/50 text-[#0059bb] dark:text-blue-300 border border-[#d8e2ff] dark:border-blue-900/60">
                        <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Google Review</span>
                      </span>
                    </div>

                    {/* Stars */}
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: editingReview.rating || 5 }).map((_, i) => (
                        <Star key={i} className="size-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>

                    {/* Quotation text */}
                    <blockquote className="text-xs text-[#414754] dark:text-slate-300 leading-relaxed italic bg-slate-50/70 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      "{editingReview.reviewText || 'Review text preview...'}"
                    </blockquote>

                    {/* External Link */}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <ShieldCheck className="size-3 text-emerald-600 dark:text-emerald-400" />
                        <span>Verified Customer</span>
                      </span>
                      <a
                        href={editingReview.reviewUrl || ITK_GOOGLE_MAPS_LISTING_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0059bb] dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
                      >
                        <span>View on Google</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2 sticky bottom-0 bg-white dark:bg-[#111a2c]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveReview}
                disabled={actionInProgress}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0059bb] hover:bg-[#004ca0] text-white shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {actionInProgress ? 'Saving to Google Sheets...' : 'Save Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleReviewsManager;
