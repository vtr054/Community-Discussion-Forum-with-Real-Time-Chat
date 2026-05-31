import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { PlusCircle, ArrowLeft, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';

const CreateDiscussion = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (!title.trim() || !description.trim()) {
      setError('Title and description are required');
      setSubmitting(false);
      return;
    }

    try {
      const res = await api.post('/discussions', {
        title: title.trim(),
        description: description.trim(),
        category,
        tags,
      });

      if (res.success) {
        navigate(`/discussion/${res.data._id}`);
      }
    } catch (err) {
      setError(err.message || 'Could not create discussion. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white mb-6 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 mr-1 transform group-hover:-translate-x-0.5 transition-transform" />
        Back to Dashboard
      </Link>

      <div className="glass-panel p-8 rounded-2xl border border-slate-800/80 relative overflow-hidden shadow-xl">
        {/* Top Glow Decorator */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-600 to-indigo-600" />

        <div className="flex items-center space-x-2.5 mb-8">
          <Sparkles className="h-6 w-6 text-violet-400" />
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Start a New Topic</h1>
            <p className="text-slate-400 text-xs mt-1">Host a persistent forum thread combined with a live Socket chat room</p>
          </div>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-lg flex items-start space-x-2 text-sm mb-6 animate-fadeIn">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Topic Title
            </label>
            <input
              type="text"
              required
              maxLength={100}
              className="glass-input w-full px-4 py-3 rounded-lg text-white text-sm placeholder-slate-600 focus:border-violet-500 transition-all"
              placeholder="e.g. How to scale real-time WebSocket connections?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Category Dropdown Selection */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Discussion Category
            </label>
            <select
              className="glass-input w-full px-4 py-3 rounded-lg text-slate-300 text-sm focus:border-violet-500 transition-all bg-slate-900"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="General">General Discussion</option>
              <option value="Technology">Technology & Coding</option>
              <option value="Q&A">Questions & Answers</option>
              <option value="Support">Help & Support</option>
              <option value="Showcase">Project Showcase</option>
              <option value="Random">Random Chit-Chat</option>
            </select>
          </div>

          {/* Description details */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Context or Description
            </label>
            <textarea
              required
              rows={6}
              className="glass-input w-full px-4 py-3 rounded-lg text-white text-sm placeholder-slate-600 focus:border-violet-500 transition-all resize-y"
              placeholder="Write a clear summary, describe your question, or set expectations for this chat room..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Tags */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
              Tags (Comma separated)
            </label>
            <input
              type="text"
              className="glass-input w-full px-4 py-3 rounded-lg text-white text-sm placeholder-slate-600 focus:border-violet-500 transition-all"
              placeholder="e.g. react, websockets, nodejs, mongodb"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* Form Action Submits */}
          <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-900/60">
            <Link
              to="/"
              className="text-slate-400 hover:text-white text-sm font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center py-2.5 px-6 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all shadow-md shadow-violet-600/20 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Publish Topic
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateDiscussion;
