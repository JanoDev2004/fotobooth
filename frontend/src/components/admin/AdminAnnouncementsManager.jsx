import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Pin,
  Upload,
  X,
  Eye,
  EyeOff,
  Loader2,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAnnouncementsStore } from '../../stores/useAnnouncementsStore';
import { formatDate } from '../../utils/dateFormat';

const TAGS = ['Update', 'New Drop', 'Upcoming', 'Event', 'Maintenance'];

/**
 * Admin CRUD manager for posting, editing, and deleting announcements with uploaded images.
 */
export default function AdminAnnouncementsManager({ darkMode }) {
  const {
    announcements,
    fetchAnnouncements,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement
  } = useAnnouncementsStore();

  useEffect(() => {
    fetchAnnouncements({ admin: true });
  }, [fetchAnnouncements]);

  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Update');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isPublished, setIsPublished] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState(null);

  const fileInputRef = useRef(null);

  const cardClass = darkMode
    ? 'bg-[#16171d] border-zinc-800 text-zinc-100'
    : 'bg-white border-stone-200/80 text-zinc-900 shadow-xs';

  const inputClass = darkMode
    ? 'bg-zinc-900 border-zinc-800 focus:border-blue-500 text-zinc-100'
    : 'bg-zinc-50 border-zinc-200 focus:border-blue-500 text-zinc-900';

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setTag('Update');
    setImageUrl('');
    setImageFile(null);
    setIsPublished(true);
    setPinned(false);
    setFeatured(false);
    setShowForm(false);
  };

  const handleStartEdit = (post) => {
    setEditingId(post._id);
    setTitle(post.title);
    setContent(post.content);
    setTag(post.tag || 'Update');
    setImageUrl(post.imageUrl || '');
    setImageFile(null);
    setIsPublished(post.isPublished !== false);
    setPinned(Boolean(post.pinned));
    setFeatured(Boolean(post.featured));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP, GIF, AVIF)');
      e.target.value = '';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image exceeds 10MB limit');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!title.trim() || !content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateAnnouncement(editingId, {
          title,
          content,
          tag,
          imageUrl,
          imageFile,
          isPublished,
          pinned,
          featured
        });
        toast.success('Announcement updated!');
      } else {
        await createAnnouncement({
          title,
          content,
          tag,
          imageUrl,
          imageFile,
          isPublished,
          pinned,
          featured
        });
        toast.success('Announcement posted!');
      }
      resetForm();
    } catch (err) {
      toast.error(err.message || 'Could not save announcement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await deleteAnnouncement(id);
      if (editingId === id) resetForm();
      toast.success('Announcement deleted');
    } catch (err) {
      toast.error(err.message || 'Could not delete announcement');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFeatured = async (post) => {
    if (togglingFeaturedId) return;
    setTogglingFeaturedId(post._id);
    try {
      const nextFeatured = !post.featured;
      await updateAnnouncement(post._id, { featured: nextFeatured });
      toast.success(
        nextFeatured
          ? 'Added to Latest Drops on Home!'
          : 'Removed from Latest Drops on Home'
      );
    } catch (err) {
      toast.error(err.message || 'Could not update featured status');
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  const publishedCount = useMemo(
    () => announcements.filter((a) => a.isPublished).length,
    [announcements]
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div>
          <div className="flex items-center gap-2 text-blue-500 text-xs font-black uppercase tracking-wider mb-1">
            <Megaphone className="w-4 h-4" />
            <span>Announcements Manager</span>
          </div>
          <h2 className="text-xl font-bold">Post, Edit & Manage Studio Announcements</h2>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            {publishedCount} published of {announcements.length} total posts shown on Home & /announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
          className="px-4 py-2.5 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-md shadow-blue-500/25 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Close Editor' : 'New Announcement'}</span>
        </button>
      </div>

      {/* Create / Edit Form */}
      <AnimatePresence initial={false}>
        {showForm && (
          <motion.form
            key="announcement-form"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            className={`p-6 rounded-2xl border space-y-4 ${cardClass}`}
          >
          <h3 className="text-sm font-black uppercase tracking-wider text-blue-500">
            {editingId ? 'Edit Announcement' : 'Create New Announcement'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Holiday Vintage Frames Are Live!"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${inputClass}`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Tag
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none ${inputClass}`}
              >
                {TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
              Announcement Content *
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your announcement message..."
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs outline-none resize-none ${inputClass}`}
            />
          </div>

          {/* Image Upload & Preview */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
              Cover Image (Optional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-500/12 text-blue-500 hover:bg-blue-500/20 flex items-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>{imageUrl ? 'Change Image' : 'Upload Image'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl('');
                    setImageFile(null);
                  }}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-500/12 text-rose-500 hover:bg-rose-500/20 cursor-pointer"
                >
                  Remove Image
                </button>
              )}
            </div>

            {imageUrl && (
              <div className="mt-2 relative w-full max-w-sm h-40 rounded-2xl overflow-hidden border border-zinc-700/40">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Publish & Pin Options */}
          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="accent-blue-500"
              />
              <span>Published (visible on website)</span>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="accent-blue-500"
              />
              <span>Pin to top</span>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-blue-500"
              />
              <span>Feature in Latest Drops (Home)</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={resetForm}
              className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                darkMode ? 'border-zinc-700 text-zinc-300' : 'border-zinc-300 text-zinc-700'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-full text-xs font-black bg-gradient-to-r from-sky-400 to-blue-600 hover:from-sky-500 hover:to-blue-700 text-white shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isSubmitting
                  ? editingId
                    ? 'Saving...'
                    : 'Publishing...'
                  : editingId
                  ? 'Save Changes'
                  : 'Publish Announcement'}
              </span>
            </button>
          </div>
        </motion.form>
        )}
      </AnimatePresence>

      {/* Existing Announcements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {announcements.map((post) => (
          <div key={post._id} className={`rounded-2xl border overflow-hidden flex flex-col ${cardClass}`}>
            {post.imageUrl && (
              <div className="w-full h-40 bg-zinc-900/20 relative">
                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full font-bold bg-blue-500/12 text-blue-500">
                      {post.tag || 'Update'}
                    </span>
                    {post.pinned && (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-bold bg-sky-500/15 text-sky-400">
                        <Pin className="w-2.5 h-2.5" /> Pinned
                      </span>
                    )}
                    {post.featured && (
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-bold bg-amber-500/15 text-amber-500">
                        <Star className="w-2.5 h-2.5 fill-current" /> Featured
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-bold ${
                        post.isPublished
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-zinc-500/15 text-zinc-400'
                      }`}
                    >
                      {post.isPublished ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                      {post.isPublished ? 'Live' : 'Draft'}
                    </span>
                  </div>
                  <span className="text-zinc-400">
                    {formatDate(post.createdAt)}
                  </span>
                </div>

                <h3 className="text-sm font-extrabold">{post.title}</h3>
                <p className={`text-xs line-clamp-2 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {post.content}
                </p>
              </div>

              <div className={`flex items-center justify-end gap-2 pt-2 border-t flex-wrap ${darkMode ? 'border-zinc-800' : 'border-zinc-200/70'}`}>
                <button
                  type="button"
                  disabled={togglingFeaturedId === post._id}
                  onClick={() => handleToggleFeatured(post)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                    post.featured
                      ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-500'
                      : darkMode
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {togglingFeaturedId === post._id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Star className={`w-3 h-3 ${post.featured ? 'fill-current' : ''}`} />
                  )}
                  <span>{post.featured ? 'Featured' : 'Feature'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStartEdit(post)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-500/12 hover:bg-blue-500/20 text-blue-500 flex items-center gap-1 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={deletingId === post._id}
                  onClick={() => handleDelete(post._id)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/12 hover:bg-rose-500/20 text-rose-500 flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deletingId === post._id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Trash2 className="w-3 h-3" />
                  )}
                  <span>{deletingId === post._id ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
