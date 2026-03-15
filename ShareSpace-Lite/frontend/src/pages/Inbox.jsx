import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { MessageSquare, User as UserIcon } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const Inbox = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchConversations = async () => {
      try {
        const { data } = await axios.get('/messages/conversations');
        setConversations(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };

    fetchConversations();
  }, [token, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="bg-pink-100 p-3 rounded-2xl">
          <MessageSquare className="h-8 w-8 text-pink-500" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900">Your Inbox</h1>
          <p className="text-gray-500 font-medium mt-1">Chat with buyers and sellers</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400 font-medium animate-pulse">
            Loading conversations...
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-16 text-center">
            <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-dashed border-gray-200">
              <MessageSquare className="h-10 w-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No messages yet</h3>
            <p className="text-gray-500">When you chat with a buyer or seller, it will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {conversations.map((conv, idx) => (
              <Link
                key={idx}
                to={`/item/${conv.item._id}?chat=${conv.otherUser._id}`}
                className="block p-6 hover:bg-gray-50 transition-colors group"
              >
                <div className="flex gap-5 items-center">
                  <div className="h-16 w-16 bg-gray-100 rounded-xl overflow-hidden shadow-sm flex-shrink-0 relative">
                    <img 
                      src={`https://sharespace-backend-7cny.onrender.com${conv.item.image}`}
                      className="h-full w-full object-cover"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/100'; }}
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-gray-900 truncate group-hover:text-pink-600 transition-colors">
                        {conv.item.title}
                      </h4>
                      <span className="text-xs text-gray-400 font-medium whitespace-nowrap ml-4">
                        {formatDistanceToNow(new Date(conv.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mb-1.5 overflow-hidden text-ellipsis whitespace-nowrap">
                      <UserIcon className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                      <span className="text-sm font-semibold text-gray-700 truncate">{conv.otherUser.name}</span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">
                      {conv.lastMessage}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;
