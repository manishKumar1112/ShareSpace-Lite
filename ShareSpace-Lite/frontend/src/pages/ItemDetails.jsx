import { useState, useEffect, useContext, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { Send, Clock, IndianRupee, User as UserIcon, MessageSquare, AlertCircle, ShoppingBag, Star, QrCode, X, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import StarDisplay from '../components/StarDisplay';

const ItemDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const navigate = useNavigate();
  
  const [item, setItem] = useState(null);
  const [bids, setBids] = useState([]);
  const [bidAmount, setBidAmount] = useState('');
  
  const [messages, setMessages] = useState([]);
  const [messageContent, setMessageContent] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatUser, setChatUser] = useState(null);
  const messagesEndRef = useRef(null);

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [adminUpi, setAdminUpi] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    const fetchItemData = async () => {
      try {
        const { data } = await axios.get(`/items/${id}`);
        setItem(data);
        if (data.isAuction) {
          const resBids = await axios.get(`/bids/${id}`);
          setBids(resBids.data);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchItemData();
  }, [id]);

  useEffect(() => {
    const chatId = searchParams.get('chat');
    if (chatId) {
      setShowChat(true);
      setChatUser(chatId);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchMessages = async () => {
      if (item && user && showChat) {
        try {
          const otherUserId = chatUser || (item.sellerId._id === user._id ? null : item.sellerId._id);
          if (otherUserId) {
            const { data } = await axios.get(`/messages/${item._id}/${otherUserId}`);
            setMessages(data);
            setChatUser(otherUserId); // ensure we track who we are talking to
          }
        } catch (err) {
          console.error(err);
        }
      }
    };
    fetchMessages();
  }, [item, user, showChat, chatUser]);

  useEffect(() => {
    if (socket && item) {
      socket.emit('join_room', item._id);

      const handleReceiveBid = (newBid) => {
        setBids((prev) => [newBid, ...prev].sort((a,b) => b.amount - a.amount));
      };

      const handleReceiveMessage = (newMsg) => {
        setMessages((prev) => [...prev, newMsg]);
      };

      socket.on('receive_bid', handleReceiveBid);
      socket.on('receive_message', handleReceiveMessage);

      return () => {
        socket.off('receive_bid', handleReceiveBid);
        socket.off('receive_message', handleReceiveMessage);
      };
    }
  }, [socket, item]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleBid = (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    const highestBid = bids.length > 0 ? bids[0].amount : item.price;
    if (Number(bidAmount) <= highestBid) {
      alert(`Bid must be higher than ₹${highestBid}`);
      return;
    }

    const newBid = {
      itemId: item._id,
      bidderId: user._id,
      amount: Number(bidAmount),
      sellerId: item.sellerId._id
    };

    socket.emit('place_bid', newBid);
    setBidAmount('');
  };

  const handleInitiatePayment = async () => {
    if (!user) return navigate('/login');
    setPaymentLoading(true);
    try {
      const res = await axios.get('/config/admin_upi_id');
      if (res.data && res.data.value) {
        setAdminUpi(res.data.value);
        setShowPaymentModal(true);
      } else {
        alert('Admin UPI ID is not configured. Cannot process payment.');
      }
    } catch (err) {
      alert('Failed to fetch payment details.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleBuyItem = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await axios.put(`/items/${item._id}/buy`);
      setItem(data);
      setShowPaymentModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error buying item');
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageContent.trim()) return;

    const data = {
      room: item._id,
      itemId: item._id,
      senderId: user._id,
      receiverId: isSeller ? chatUser : item.sellerId._id,
      content: messageContent,
    };

    socket.emit('send_message', data);
    setMessageContent('');
  };

  const handleRateUser = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a star rating');
      return;
    }
    try {
      await axios.post(`/user/${item.sellerId._id}/rating`, {
        rating,
        review,
        itemId: item._id
      });
      setRatingSubmitted(true);
      alert('Rating submitted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting rating');
    }
  };

  if (!item) return <div className="text-center py-20 text-xl text-gray-500 font-medium animate-pulse">Loading item...</div>;

  const isSeller = user && user._id === item.sellerId._id;
  const auctionActive = item.isAuction && new Date(item.auctionEndsAt) > new Date();

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 mt-4">
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 flex flex-col md:flex-row">
        <div className="md:w-1/2 p-6 bg-gray-50">
          <div className="h-[400px] rounded-2xl overflow-hidden shadow-sm bg-white">
            <img
              src={`https://sharespace-backend-7cny.onrender.com${item.image}`}
              alt={item.title}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/600?text=No+Image'; }}
            />
          </div>
        </div>
        
        <div className="md:w-1/2 p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-2">
            <span className="uppercase tracking-wider text-pink-500 font-bold text-xs">
              {item.category}
            </span>
            {item.itemNumber && (
              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs font-mono font-bold tracking-wider border border-gray-200">
                {item.itemNumber}
              </span>
            )}
          </div>
          <h1 className="text-4xl font-black text-gray-900 mb-4">{item.title}</h1>
          <p className="text-gray-500 text-lg mb-8 leading-relaxed flex-grow">
            {item.description}
          </p>
          
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-sm font-bold text-gray-500 mb-1">Price</p>
                <div className="flex items-center text-4xl font-black text-gray-900 tracking-tight">
                  <IndianRupee className="h-8 w-8 text-pink-500 -ml-1 mr-1" />
                  {item.price}
                </div>
              </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-800 mb-1">
                    <UserIcon className="h-4 w-4 text-gray-500" />
                    Seller: <span className="font-bold">{item.sellerId.name}</span>
                  </div>
                  <StarDisplay rating={item.sellerId.averageRating || 0} numRatings={item.sellerId.numRatings || 0} size="sm" />
                </div>
            </div>
            
            {item.isAuction && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center gap-2 mb-4 text-orange-500 font-bold">
                  <Clock className="h-5 w-5" />
                  {auctionActive ? `Auction ends ${formatDistanceToNow(new Date(item.auctionEndsAt), { addSuffix: true })}` : 'Auction Ended'}
                </div>
                
                {bids.length > 0 && (
                  <div className="mb-4 text-gray-900 font-semibold text-lg">
                    Highest Bid: <span className="text-pink-600 font-black">₹{bids[0].amount}</span>
                  </div>
                )}
                
                {!isSeller && auctionActive && (
                  <form onSubmit={handleBid} className="flex gap-3">
                    <input
                      type="number"
                      required
                      placeholder="Your bid amount"
                      className="flex-grow px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                    />
                    <button type="submit" className="bg-gray-900 text-white font-bold px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors shadow-sm whitespace-nowrap">
                      Place Bid
                    </button>
                  </form>
                )}
              </div>
            )}

            {!item.isAuction && item.status === 'Available' && !isSeller && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <button
                  onClick={handleInitiatePayment}
                  disabled={paymentLoading}
                  className="w-full bg-green-500 text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-green-200 hover:bg-green-600 transition-all flex items-center justify-center gap-2 disabled:bg-green-400"
                >
                  {paymentLoading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <QrCode className="h-5 w-5" />
                      Buy Item Now
                    </>
                  )}
                </button>
              </div>
            )}

            {item.status === 'Sold' && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-200 text-center font-bold mb-4">
                  This item has been Sold!
                </div>
                {!isSeller && (
                  <div className="p-4 bg-white border border-gray-200 rounded-xl mb-4">
                    <h4 className="font-bold text-gray-900 mb-2">Seller Contact Details</h4>
                    <p className="text-sm text-gray-600 mb-1"><strong>Name:</strong> {item.sellerId.name}</p>
                    <p className="text-sm text-gray-600 mb-1"><strong>Email:</strong> {item.sellerId.email}</p>
                    {item.sellerId.phone && <p className="text-sm text-gray-600 mb-3"><strong>Phone:</strong> {item.sellerId.phone}</p>}
                    <StarDisplay rating={item.sellerId.averageRating || 0} numRatings={item.sellerId.numRatings || 0} size="sm" />
                  </div>
                )}

                {!isSeller && !ratingSubmitted && (
                  <div className="p-5 bg-yellow-50 border border-yellow-200 rounded-xl mt-4 animate-in fade-in slide-in-from-bottom-2">
                    <h4 className="font-bold text-gray-900 mb-2">Rate your experience</h4>
                    <p className="text-xs text-yellow-800 mb-4">How was your transaction with {item.sellerId.name}?</p>
                    <form onSubmit={handleRateUser}>
                      <div className="flex gap-1 mb-4">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-8 w-8 cursor-pointer transition-all ${
                              (hoverRating || rating) >= star 
                                ? 'text-yellow-400 fill-yellow-400 scale-110' 
                                : 'text-gray-300 hover:text-yellow-200'
                            }`}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                          />
                        ))}
                      </div>
                      <textarea
                        className="w-full text-sm p-3 border border-yellow-200 rounded-lg mb-3 focus:ring-2 focus:ring-yellow-400 outline-none resize-none bg-white"
                        placeholder="Leave a short review (optional)..."
                        rows="2"
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                      />
                      <button 
                        type="submit"
                        className="bg-yellow-400 text-yellow-900 font-bold py-2 px-4 rounded-lg hover:bg-yellow-500 transition-colors shadow-sm text-sm"
                      >
                        Submit Review
                      </button>
                    </form>
                  </div>
                )}
                
                {!isSeller && ratingSubmitted && (
                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl mt-4 text-center text-yellow-800 font-medium text-sm">
                    Thank you for rating {item.sellerId.name}!
                  </div>
                )}
              </div>
            )}
          </div>

          {!isSeller && item.status === 'Available' && (
            <button
              onClick={() => {
                if (!user) navigate('/login');
                else setShowChat(!showChat);
              }}
              className="w-full bg-pink-500 text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-pink-200 hover:bg-pink-600 transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="h-5 w-5" />
              {showChat ? 'Hide Chat' : 'Contact Seller'}
            </button>
          )}
        </div>
      </div>

      {showChat && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex flex-col h-[500px] animate-in slide-in-from-bottom-8 duration-500">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4 mb-4">
            <div className="bg-pink-100 p-2 rounded-full">
               <MessageSquare className="h-5 w-5 text-pink-600" />
            </div>
            <h3 className="font-bold text-lg text-gray-900">
              {isSeller ? 'Chat with Buyer' : `Chat with ${item.sellerId.name}`}
            </h3>
          </div>
          
          <div className="flex-grow overflow-y-auto space-y-4 pr-2 mb-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col max-w-[75%] ${msg.senderId === user._id ? 'ml-auto items-end' : 'items-start'}`}
              >
                <div className={`px-4 py-2 rounded-2xl text-[15px] ${
                  msg.senderId === user._id 
                    ? 'bg-pink-500 text-white rounded-br-sm' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-3 relative mt-auto">
            <input
              type="text"
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="Type your message..."
              className="flex-grow bg-gray-50 border border-gray-200 rounded-full pl-5 pr-14 py-3 outline-none focus:border-pink-500 transition-all focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-all"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/80">
              <div className="flex items-center gap-3 text-gray-900">
                <div className="bg-green-100 p-2 rounded-full">
                  <QrCode className="h-6 w-6 text-green-600" />
                </div>
                <h2 className="text-xl font-black tracking-tight">Complete Payment</h2>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-900 hover:bg-gray-100 p-2.5 rounded-full transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-8 pb-10 flex flex-col items-center">
              <div className="text-center mb-6">
                <p className="text-gray-500 font-medium mb-1">Paying to shareSpace</p>
                <div className="flex items-center justify-center text-4xl font-black text-gray-900 tracking-tight">
                  <IndianRupee className="h-8 w-8 text-green-500 -ml-1 mr-1" />
                  {item.price}
                </div>
              </div>

              <div className="bg-white p-4 rounded-3xl shadow-sm border-2 border-gray-100 mb-8 w-full aspect-square flex items-center justify-center relative overflow-hidden group">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`upi://pay?pa=${adminUpi}&pn=ShareSpace&am=${item.price}&cu=INR`)}`}
                  alt="UPI QR Code"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="w-full space-y-3">
                <button
                  onClick={handleBuyItem}
                  className="w-full bg-gray-900 text-white font-bold text-lg py-4 rounded-xl shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2 transform active:scale-[0.98]"
                >
                  <CheckCircle className="h-5 w-5" />
                  I have paid
                </button>
                <p className="text-xs text-center text-gray-500 flex items-center justify-center gap-1.5 font-medium">
                  <AlertCircle className="h-3.5 w-3.5 text-gray-400" />
                  Do not click until payment is successful
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;
