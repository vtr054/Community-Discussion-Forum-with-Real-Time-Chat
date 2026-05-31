import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { MessageSquare, LogOut, Radio, User, PlusCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass-panel sticky top-0 z-50 border-b border-slate-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* Brand Logo & Connection Status */}
        <Link to="/" className="flex items-center space-x-2 text-violet-400 font-bold text-xl tracking-wide hover:opacity-90">
          <MessageSquare className="h-6 w-6 stroke-[2.5]" />
          <span>CommunitySpace</span>
          {user && (
            <span className="flex items-center text-xs px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 ml-2">
              <span className={`h-2.5 w-2.5 rounded-full mr-1.5 animate-pulse ${connected ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span className="text-[10px] text-slate-400 uppercase font-semibold">
                {connected ? 'Live' : 'Offline'}
              </span>
            </span>
          )}
        </Link>

        {/* User Navigation Options */}
        <div className="flex items-center space-x-6">
          {user ? (
            <>
              <Link
                to="/create-discussion"
                className="flex items-center space-x-1.5 text-slate-300 hover:text-violet-400 text-sm font-medium transition-colors"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Start Topic</span>
              </Link>
              
              <div className="flex items-center space-x-3 bg-slate-900/60 pl-3 pr-1 py-1 rounded-full border border-slate-800/80">
                <span className="text-slate-300 text-xs font-semibold max-w-[100px] truncate">
                  {user.username}
                </span>
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="h-7 w-7 rounded-full bg-slate-800 border border-violet-500/30"
                  onError={(e) => {
                    e.target.src = `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`;
                  }}
                />
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center space-x-1.5 text-slate-400 hover:text-rose-400 text-sm font-medium transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-4">
              <Link to="/login" className="text-slate-300 hover:text-white text-sm font-semibold transition-colors">
                Log In
              </Link>
              <Link
                to="/register"
                className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all shadow-md shadow-violet-600/20"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
