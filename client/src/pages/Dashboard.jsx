import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { MessageSquare, Users, Search, PlusCircle, Calendar, Hash, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDiscussions = async () => {
      try {
        const res = await api.get('/discussions');
        if (res.success) {
          setDiscussions(res.data);
        }
      } catch (err) {
        console.error('Error fetching discussions:', err.message);
        setError('Could not load discussion topics. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDiscussions();
  }, []);

  // Filter categories dynamically
  const categories = ['All', ...new Set(discussions.map((d) => d.category))];

  // Filtering Logic
  const filteredDiscussions = discussions.filter((disc) => {
    const matchesSearch =
      disc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      disc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      disc.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || disc.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      
      {/* Welcome Banner */}
      <div className="mb-10 p-8 rounded-2xl bg-gradient-to-r from-violet-900/40 via-indigo-900/30 to-slate-950 border border-violet-500/20 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl -z-10 animate-pulse-slow" />
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Welcome to the Community Forum!
        </h1>
        <p className="text-slate-300 text-base mt-2 max-w-2xl">
          Create discussions, ask questions, leave feedback, or jump straight into rooms to chat with online members in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Filter Options & Main Search Feed */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
            <div className="relative w-full sm:max-w-xs">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                className="glass-input w-full pl-9 pr-4 py-2 rounded-lg text-sm text-white placeholder-slate-500"
                placeholder="Search topics or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Select Toggles */}
            <div className="flex gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none py-1">
              {categories.slice(0, 5).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                    selectedCategory === cat
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                      : 'bg-slate-800/50 text-slate-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Discussions Cards Feed */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="glass-panel p-6 rounded-xl border border-slate-800 animate-pulse h-36" />
              ))}
            </div>
          ) : filteredDiscussions.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/20 rounded-2xl border border-slate-800 border-dashed">
              <MessageSquare className="h-12 w-12 text-slate-600 mx-auto mb-4 stroke-[1.5]" />
              <h3 className="text-lg font-semibold text-white">No discussions found</h3>
              <p className="text-slate-400 text-sm mt-1">
                Be the first to start a thread about this topic!
              </p>
              <Link
                to="/create-discussion"
                className="mt-4 inline-flex items-center space-x-1 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Create Topic</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDiscussions.map((disc) => (
                <div
                  key={disc._id}
                  className="glass-panel glass-panel-hover p-6 rounded-xl border border-slate-800/80 flex flex-col justify-between"
                >
                  <div>
                    {/* Header: User, Date, Category */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <img
                          src={disc.creator?.avatar}
                          alt={disc.creator?.username}
                          className="h-6 w-6 rounded-full bg-slate-800 border border-violet-500/20"
                          onError={(e) => {
                            e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${disc.creator?.username}`;
                          }}
                        />
                        <span className="text-xs font-semibold text-slate-300">
                          {disc.creator?.username || 'Anonymous'}
                        </span>
                        <span className="text-slate-600 text-[10px]">•</span>
                        <div className="flex items-center text-slate-500 text-[10px]">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(disc.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <span className="text-[10px] font-bold text-violet-400 px-2 py-0.5 rounded-full bg-violet-950/30 border border-violet-800/20 uppercase tracking-wider">
                        {disc.category}
                      </span>
                    </div>

                    {/* Topic Title */}
                    <Link to={`/discussion/${disc._id}`} className="block group">
                      <h2 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors tracking-tight line-clamp-1">
                        {disc.title}
                      </h2>
                      <p className="text-slate-400 text-sm mt-1.5 line-clamp-2 leading-relaxed">
                        {disc.description}
                      </p>
                    </Link>
                  </div>

                  {/* Footer: Badges & Join Action Button */}
                  <div className="mt-4 pt-4 border-t border-slate-900/60 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {disc.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center text-[10px] font-semibold text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800/60"
                        >
                          <Hash className="h-2.5 w-2.5 mr-0.5 text-slate-500" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={`/discussion/${disc._id}`}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-violet-400 hover:text-violet-300 transition-all group"
                    >
                      <span>Join Room & Chat</span>
                      <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Quick Action Widgets & Stats */}
        <div className="space-y-6">
          {/* Quick Create CTA */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/80 bg-gradient-to-br from-slate-900/60 to-slate-950 shadow-md">
            <h3 className="font-bold text-white text-base mb-2">Have a question?</h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Start a new discussion thread. Other members can comment on it or chat about it live inside the dedicated room.
            </p>
            <Link
              to="/create-discussion"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow-md shadow-violet-600/10 cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Start New Thread</span>
            </Link>
          </div>

          {/* Quick Forum Guidelines Widget */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/80">
            <h3 className="font-bold text-white text-sm mb-3">Forum Guidelines</h3>
            <ul className="space-y-2 text-xs text-slate-400 leading-relaxed list-disc list-inside">
              <li>Keep chats relevant to the topic.</li>
              <li>Be respectful and constructive.</li>
              <li>Use code tags or formatting when pasting blocks of code.</li>
              <li>Search existing threads before starting a duplicate one.</li>
            </ul>
          </div>
          
          {/* Stats Summary Widget */}
          <div className="glass-panel p-6 rounded-xl border border-slate-800/80 bg-slate-900/30">
            <h3 className="font-bold text-slate-300 text-xs uppercase tracking-wider mb-4">Platform Activity</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Total Threads</span>
                <span className="text-2xl font-bold text-white mt-1 block">{discussions.length}</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Active Rooms</span>
                <span className="text-2xl font-bold text-violet-400 mt-1 block">
                  {discussions.length > 0 ? Math.ceil(discussions.length / 2) : 0}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
