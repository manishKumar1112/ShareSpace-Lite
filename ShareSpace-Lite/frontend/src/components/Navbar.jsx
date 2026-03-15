import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { ShoppingBag, Bell, User as UserIcon, LogOut, PlusCircle, MessageSquare, ShieldAlert } from 'lucide-react';
import AdminDialog from './AdminDialog';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { notifications, setNotifications } = useContext(SocketContext);
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAdminDialog, setShowAdminDialog] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const markAsRead = async (notifId) => {
    try {
      await axios.put(`/notifications/${notifId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-pink-500 p-2 rounded-xl group-hover:bg-pink-600 transition-colors">
              <ShoppingBag className="text-white h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">ShareSpace</span>
          </Link>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                <Link to="/" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">
                  <ShoppingBag className="h-4 w-4" />
                  Buy Items
                </Link>
                <Link to="/create-listing" className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-pink-600 transition-colors">
                  <PlusCircle className="h-4 w-4" />
                  Sell Item
                </Link>
                <Link to="/inbox" className="text-gray-600 hover:text-pink-600 transition-colors">
                  <MessageSquare className="h-5 w-5" />
                </Link>
                <div className="relative">
                  <div 
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="cursor-pointer text-gray-600 hover:text-pink-600 transition-colors"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold shadow-sm">
                        {unreadCount}
                      </span>
                    )}
                  </div>

                  {showDropdown && (
                    <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden transform opacity-100 scale-100 transition-all font-sans">
                      <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900">Notifications</h3>
                        <span className="text-xs bg-pink-100 text-pink-600 font-bold px-2 py-1 rounded-full">{unreadCount} New</span>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-sm text-gray-500">No recent notifications</div>
                        ) : (
                          notifications.map((notif) => (
                            <div 
                              key={notif._id} 
                              onClick={() => {
                                if (!notif.isRead) markAsRead(notif._id);
                                if (notif.relatedItemId) {
                                  navigate(`/item/${notif.relatedItemId}`);
                                  setShowDropdown(false);
                                } else if (notif.type === 'message') {
                                  navigate('/inbox');
                                  setShowDropdown(false);
                                }
                              }}
                              className={`p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors ${!notif.isRead ? 'bg-pink-50/30' : ''}`}
                            >
                              <p className={`text-sm ${!notif.isRead ? 'text-gray-900 font-bold' : 'text-gray-600'}`}>
                                {notif.content}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <Link to="/profile" className="text-gray-600 hover:text-pink-600 transition-colors">
                  <UserIcon className="h-5 w-5" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowAdminDialog(true)}
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-pink-600 transition-colors"
                  title="Admin Settings"
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span className="hidden sm:inline">Admin</span>
                </button>
                <div className="w-px h-4 bg-gray-200 mx-1"></div>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg transition-colors shadow-sm shadow-pink-200"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <AdminDialog isOpen={showAdminDialog} onClose={() => setShowAdminDialog(false)} />
    </nav>
  );
};

export default Navbar;
