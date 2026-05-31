import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { api } from '../services/api';
import { 
  ArrowLeft, Calendar, MessageSquare, Send, Users, 
  Trash2, SendHorizontal, Keyboard, RefreshCw, Hash 
} from 'lucide-react';

const DiscussionDetail = () => {
  const { id: discussionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, connected } = useSocket();

  // Content States
  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  
  // Real-Time Chat States
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [roomUsers, setRoomUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  
  // Loading & UI States
  const [loading, setLoading] = useState(true);
  const [commenting, setCommenting] = useState(false);
  const [error, setError] = useState('');
  
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // 1. Fetch Discussion Details, Comments, and Chat History on Mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [discRes, commentsRes, messagesRes] = await Promise.all([
          api.get(`/discussions/${discussionId}`),
          api.get(`/comments/${discussionId}`),
          api.get(`/messages/${discussionId}`),
        ]);

        if (discRes.success) setDiscussion(discRes.data);
        if (commentsRes.success) setComments(commentsRes.data);
        if (messagesRes.success) setMessages(messagesRes.data);
      } catch (err) {
        console.error('Error loading detail data:', err.message);
        setError('Failed to fetch discussion details. It might have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [discussionId]);

  // 2. Setup Socket.IO Event Listeners inside the Room
  useEffect(() => {
    if (!socket || !connected) return;

    // Join discussion socket room
    socket.emit('join_room', { discussionId });

    // Listener: Receive incoming real-time chat message
    socket.on('receive_message', (message) => {
      setMessages((prev) => [...prev, message]);
      scrollToBottom();
    });

    // Listener: Receive system notices (joins, leaves, disconnects)
    socket.on('system_message', (systemMsg) => {
      // Structure system logs like normal messages with a specific identifier
      setMessages((prev) => [...prev, { ...systemMsg, isSystem: true }]);
      scrollToBottom();
    });

    // Listener: Track active room users
    socket.on('room_users', ({ users }) => {
      setRoomUsers(users);
    });

    // Listener: Typing notification started
    socket.on('user_typing', ({ username }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        next.add(username);
        return next;
      });
    });

    // Listener: Typing notification stopped
    socket.on('user_stop_typing', ({ username }) => {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        next.delete(username);
        return next;
      });
    });

    // Clean up event listeners and leave room on unmount
    return () => {
      socket.emit('leave_room', { discussionId });
      socket.off('receive_message');
      socket.off('system_message');
      socket.off('room_users');
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [socket, connected, discussionId]);

  // 3. Scroll to Chat Bottom
  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  // 4. Handle Typing Indicator Emitters
  const handleMessageChange = (e) => {
    setNewMessage(e.target.value);

    if (!socket || !connected) return;

    // Emit typing status
    socket.emit('typing', { discussionId });

    // Clear previous timeout and set a new stop_typing delay
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { discussionId });
    }, 2000); // 2 seconds debounce threshold
  };

  // 5. Send Live Chat Message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket || !connected) return;

    // Emit socket message
    socket.emit('send_message', {
      discussionId,
      content: newMessage.trim(),
    });

    // Stop typing immediately on send
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    socket.emit('stop_typing', { discussionId });
    
    setNewMessage('');
  };

  // 6. Post Persistent Comment
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setCommenting(true);
    try {
      const res = await api.post(`/comments/${discussionId}`, {
        content: newComment.trim(),
      });
      if (res.success) {
        setComments((prev) => [...prev, res.data]);
        setNewComment('');
      }
    } catch (err) {
      console.error('Failed to submit comment:', err.message);
      alert('Could not submit comment. Please verify login.');
    } finally {
      setCommenting(false);
    }
  };

  // 7. Delete Discussion (Creator Only)
  const handleDeleteDiscussion = async () => {
    if (!window.confirm('Are you sure you want to delete this discussion and all its comments/messages? This action is irreversible.')) {
      return;
    }

    try {
      const res = await api.delete(`/discussions/${discussionId}`);
      if (res.success) {
        navigate('/');
      }
    } catch (err) {
      console.error('Error deleting discussion:', err.message);
      alert(err.message || 'Could not delete discussion.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="h-8 w-8 text-violet-500 animate-spin" />
          <span className="text-sm text-slate-400">Loading discussion space...</span>
        </div>
      </div>
    );
  }

  if (error || !discussion) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-6">
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-6 rounded-2xl">
          <h2 className="text-xl font-bold mb-2">Unavailable Topic</h2>
          <p className="text-sm mb-4">{error || 'This discussion does not exist or has been deleted.'}</p>
          <Link to="/" className="inline-flex items-center text-xs font-semibold text-violet-400 hover:text-white bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isCreator = user && discussion.creator && user._id === discussion.creator._id;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      
      {/* Back Button */}
      <Link
        to="/"
        className="inline-flex items-center text-xs font-semibold text-slate-400 hover:text-white mb-6 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 mr-1 transform group-hover:-translate-x-0.5 transition-transform" />
        Back to Dashboard
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ======================================================== */}
        {/* LEFT COLUMN: Topic Details & Comments Thread            */}
        {/* ======================================================== */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Forum Post Card */}
          <div className="glass-panel p-8 rounded-2xl border border-slate-800/80 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500" />
            
            {/* Header metadata */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <img
                  src={discussion.creator?.avatar}
                  alt={discussion.creator?.username}
                  className="h-8 w-8 rounded-full bg-slate-800 border border-violet-500/20"
                />
                <div>
                  <div className="text-xs font-semibold text-white">
                    {discussion.creator?.username || 'Anonymous'}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center mt-0.5">
                    <Calendar className="h-3 w-3 mr-1" />
                    Posted on {new Date(discussion.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-violet-400 px-2.5 py-0.5 rounded-full bg-violet-950/30 border border-violet-800/20 uppercase tracking-wider">
                  {discussion.category}
                </span>
                
                {isCreator && (
                  <button
                    onClick={handleDeleteDiscussion}
                    className="p-1.5 rounded-lg bg-rose-950/30 border border-rose-900/30 text-rose-400 hover:bg-rose-900 hover:text-white transition-all cursor-pointer"
                    title="Delete Topic"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Title & Description Body */}
            <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight">
              {discussion.title}
            </h1>
            <p className="text-slate-300 text-sm mt-4 leading-relaxed whitespace-pre-wrap">
              {discussion.description}
            </p>

            {/* Badges */}
            <div className="mt-6 flex flex-wrap gap-1.5 pt-4 border-t border-slate-900/60">
              {discussion.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center text-[10px] font-semibold text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded border border-slate-800"
                >
                  <Hash className="h-2.5 w-2.5 mr-0.5 text-slate-500" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Persistent Comment Section */}
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-violet-400" />
              <span>Discussion Thread ({comments.length})</span>
            </h2>

            {/* Post New Comment Card */}
            {user ? (
              <form onSubmit={handlePostComment} className="glass-panel p-4 rounded-xl border border-slate-800/80">
                <textarea
                  required
                  rows={3}
                  className="glass-input w-full px-3 py-2 rounded-lg text-white text-xs placeholder-slate-600 focus:border-violet-500 transition-all resize-y"
                  placeholder="Share your thoughts on this topic..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <div className="flex justify-end mt-3">
                  <button
                    type="submit"
                    disabled={commenting || !newComment.trim()}
                    className="inline-flex items-center py-1.5 px-4 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-all shadow shadow-violet-600/10 cursor-pointer disabled:opacity-40"
                  >
                    {commenting ? (
                      <RefreshCw className="h-3 w-3 animate-spin mr-1" />
                    ) : (
                      'Post Reply'
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/20 text-center text-xs text-slate-400">
                Please <Link to="/login" className="text-violet-400 font-bold hover:underline">log in</Link> to post comments.
              </div>
            )}

            {/* Comment Cards List */}
            {comments.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-slate-800 text-center text-slate-500 text-xs">
                No replies posted yet. Write a comment to kickstart the discussion!
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comm) => (
                  <div key={comm._id} className="glass-panel p-5 rounded-xl border border-slate-900 bg-slate-900/20">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <img
                          src={comm.creator?.avatar}
                          alt={comm.creator?.username}
                          className="h-6 w-6 rounded-full bg-slate-800 border border-violet-500/20"
                        />
                        <span className="text-xs font-semibold text-white">
                          {comm.creator?.username || 'Anonymous'}
                        </span>
                        <span className="text-slate-600 text-[10px]">•</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(comm.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-slate-300 text-xs leading-relaxed whitespace-pre-wrap">
                      {comm.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT COLUMN: Real-Time Chat Space                       */}
        {/* ======================================================== */}
        <div className="lg:col-span-1 flex flex-col h-[75vh] max-h-[600px] min-h-[450px]">
          
          {/* Chat Container */}
          <div className="glass-panel rounded-2xl border border-slate-800/80 shadow-lg flex flex-col flex-1 overflow-hidden relative">
            <div className="absolute top-0 left-0 right-0 h-1 bg-violet-600" />
            
            {/* Chat header */}
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/35">
              <div>
                <h3 className="font-extrabold text-white text-sm tracking-tight flex items-center">
                  <span className="h-2 w-2 bg-emerald-500 rounded-full mr-2 animate-pulse" />
                  Live Chat Room
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Instant messages aren't saved in the forum threads</p>
              </div>

              {/* Online Users Count Widget */}
              <div className="flex items-center space-x-1 text-slate-400 text-xs" title={`${roomUsers.length} online users`}>
                <Users className="h-4 w-4 text-violet-400" />
                <span className="font-bold text-white text-xs">{roomUsers.length}</span>
              </div>
            </div>

            {/* Chat message history feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6">
                  <MessageSquare className="h-8 w-8 text-slate-700 mb-2 stroke-[1.5]" />
                  <span className="text-[10px] text-slate-500">Live chat started. Send a message to say hello!</span>
                </div>
              ) : (
                messages.map((msg, index) => {
                  // Check if system alert message
                  if (msg.isSystem) {
                    return (
                      <div key={index} className="text-center my-2">
                        <span className="inline-block text-[9px] font-semibold text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded-full border border-slate-800/30">
                          {msg.content}
                        </span>
                      </div>
                    );
                  }

                  const isMe = user && msg.sender && msg.sender._id === user._id;

                  return (
                    <div key={msg._id || index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      {/* Sender username */}
                      {!isMe && (
                        <span className="text-[9px] text-slate-400 font-semibold mb-0.5 ml-2.5">
                          {msg.sender?.username || 'Anonymous'}
                        </span>
                      )}
                      
                      <div className="flex items-end space-x-1.5 max-w-[85%] group">
                        {!isMe && (
                          <img
                            src={msg.sender?.avatar}
                            alt="avatar"
                            className="h-5 w-5 rounded-full bg-slate-800 border border-slate-800"
                          />
                        )}
                        
                        <div
                          className={`px-3 py-1.5 rounded-xl text-xs leading-relaxed shadow-sm break-words ${
                            isMe
                              ? 'bg-violet-600 text-white rounded-br-none'
                              : 'bg-slate-900 border border-slate-850 text-slate-200 rounded-bl-none'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                      
                      {/* Timestamp */}
                      <span className={`text-[8px] text-slate-500 mt-0.5 ${isMe ? 'mr-1' : 'ml-8'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Typing indicators */}
            {typingUsers.size > 0 && (
              <div className="px-4 py-1.5 bg-slate-950/70 border-t border-slate-900/40 text-[9px] text-violet-400 flex items-center italic">
                <Keyboard className="h-3 w-3 mr-1 animate-pulse" />
                <span>
                  {Array.from(typingUsers).join(', ')} {typingUsers.size === 1 ? 'is' : 'are'} typing...
                </span>
              </div>
            )}

            {/* Chat inputs */}
            {user ? (
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800/80 bg-slate-900/35 flex items-center space-x-2">
                <input
                  type="text"
                  required
                  className="glass-input flex-1 px-3 py-2 rounded-lg text-xs text-white placeholder-slate-500"
                  placeholder="Type a live chat message..."
                  value={newMessage}
                  onChange={handleMessageChange}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-2 rounded-lg text-white bg-violet-600 hover:bg-violet-500 transition-all disabled:opacity-40 cursor-pointer shadow shadow-violet-600/10 shrink-0"
                >
                  <SendHorizontal className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <div className="p-3 border-t border-slate-850 bg-slate-900/35 text-center text-[10px] text-slate-400">
                Please login to chat in real time.
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default DiscussionDetail;
