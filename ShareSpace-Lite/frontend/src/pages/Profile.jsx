import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Edit, Trash2, Package, User as UserIcon } from 'lucide-react';
import StarDisplay from '../components/StarDisplay';

const Profile = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [userItems, setUserItems] = useState([]);
  const [profileData, setProfileData] = useState(null);
  const [activeTab, setActiveTab] = useState('listings'); // 'listings' or 'settings'
  
  const [formData, setFormData] = useState({ name: '', phone: '', upiId: '' });
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchProfileAndItems = async () => {
      try {
        const profileRes = await axios.get('/user/profile');
        setProfileData(profileRes.data);
        setFormData({
            name: profileRes.data.name || '',
            phone: profileRes.data.phone || '',
            upiId: profileRes.data.upiId || ''
        });

        const { data } = await axios.get('/items');
        const myItems = data.filter((item) => item.sellerId._id === user._id);
        setUserItems(myItems);
      } catch (err) {
        console.error(err);
      }
    };
    if (user) fetchProfileAndItems();
  }, [user, token, navigate]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await axios.delete(`/items/${id}`);
        setUserItems(userItems.filter(item => item._id !== id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    setUpdateMsg('');
    try {
        const res = await axios.put('/user/profile', formData);
        setProfileData(res.data);
        setUpdateMsg('Profile updated successfully!');
        setTimeout(() => setUpdateMsg(''), 3000);
    } catch (err) {
        setUpdateMsg(err.response?.data?.message || 'Error updating profile');
    } finally {
        setIsUpdating(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex items-center gap-6">
        <div className="h-24 w-24 bg-pink-100 rounded-full flex items-center justify-center text-pink-500 border-4 border-white shadow-md">
          <UserIcon className="h-10 w-10" />
        </div>
        <div>
          <h2 className="text-3xl font-black text-gray-900">{user.name}</h2>
          <p className="text-gray-500 font-medium">{user.email}</p>
          {profileData && (
            <div className="mt-2">
              <StarDisplay rating={profileData.averageRating || 0} numRatings={profileData.numRatings || 0} size="md" />
            </div>
          )}
          <div className="mt-3 inline-flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
            <Package className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-bold text-gray-700">{userItems.length} Active Listings</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <div className="flex border-b border-gray-100 mb-6">
            <button 
                onClick={() => setActiveTab('listings')}
                className={`pb-3 px-6 font-bold text-sm transition-colors ${activeTab === 'listings' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
                Your Listings
            </button>
            <button 
                onClick={() => setActiveTab('settings')}
                className={`pb-3 px-6 font-bold text-sm transition-colors ${activeTab === 'settings' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
                Payment & Settings
            </button>
        </div>

        {activeTab === 'listings' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Your Active & Sold Items</h3>
              <Link to="/create-listing" className="text-sm font-bold text-pink-500 hover:text-pink-600 bg-pink-50 px-3 py-1.5 rounded-lg transition-colors">
                + New Listing
              </Link>
            </div>

        {userItems.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500 font-medium mb-3">You haven't posted any items yet.</p>
            <Link to="/create-listing" className="bg-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
              Post your first item
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {userItems.map((item) => {
              const isSold = item.status === 'Sold';
              const commPercent = item.commission_percentage || 0;
              const commAmount = item.commission_amount || 0;
              const payout = item.seller_payout_amount || item.price;
              
              return (
              <div key={item._id} className={`flex flex-col space-y-4 p-4 rounded-2xl border ${isSold ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-100'} hover:border-pink-200 hover:shadow-md transition-all group`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                      <img 
                        src={`https://sharespace-backend-7cny.onrender.com${item.image}`} 
                        className={`h-full w-full object-cover ${isSold && 'opacity-60'}`} 
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/100'; }} 
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 flex items-center gap-2">
                        {item.title}
                        {isSold && <span className="text-xs font-bold px-2 py-0.5 bg-gray-200 text-gray-700 rounded-md uppercase">Sold</span>}
                      </h4>
                      <p className="text-sm text-gray-500 font-medium">₹{item.price}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link 
                      to={`/item/${item._id}`} 
                      className="p-2 text-gray-400 hover:text-pink-500 hover:bg-pink-50 rounded-lg transition-colors"
                    >
                      View
                    </Link>
                    {!isSold && (
                      <button 
                        onClick={() => handleDelete(item._id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
                
                {isSold && (
                  <div className="mt-4 pt-4 border-t border-gray-200/60 flex flex-wrap gap-4 text-sm bg-white p-3 rounded-xl border">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Commission ({commPercent}%)</span>
                        <span className="font-semibold text-red-500">-₹{commAmount.toFixed(2)}</span>
                      </div>
                      <div className="h-8 w-px bg-gray-200 my-auto hidden sm:block"></div>
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Final Payout</span>
                        <span className="font-bold text-green-600">₹{payout.toFixed(2)}</span>
                      </div>
                      <div className="h-8 w-px bg-gray-200 my-auto hidden sm:block"></div>
                      <div className="flex flex-col flex-1 text-right sm:text-left">
                         <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Payment Status</span>
                         <span className={`font-bold ${item.sellerPaymentStatus === 'Paid' ? 'text-green-600' : 'text-orange-500'}`}>
                           {item.sellerPaymentStatus || 'Pending'}
                         </span>
                      </div>
                  </div>
                )}
              </div>
             );
            })}
           </div>
        )}
          </div>
        )}

        {activeTab === 'settings' && (
            <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Profile Settings</h3>
                {updateMsg && (
                    <div className={`mb-6 p-4 rounded-xl text-sm font-bold ${updateMsg.includes('success') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                        {updateMsg}
                    </div>
                )}
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                            <input 
                                type="text" 
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                            <input 
                                type="tel" 
                                value={formData.phone}
                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-100">
                        <h4 className="font-bold text-gray-900 mb-2">Payment Details</h4>
                        <p className="text-sm text-gray-500 mb-4">Add your UPI ID so the admin can send your payouts when your items sell.</p>
                        
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">UPI ID</label>
                            <input 
                                type="text" 
                                value={formData.upiId}
                                onChange={(e) => setFormData({...formData, upiId: e.target.value})}
                                placeholder="e.g. yourname@oksbi or 9876543210@ybl"
                                className="w-full md:w-1/2 px-4 py-3 bg-white border border-gray-300 shadow-sm rounded-xl focus:ring-2 focus:ring-pink-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex">
                        <button 
                            type="submit" 
                            disabled={isUpdating}
                            className="bg-gray-900 hover:bg-black text-white font-bold py-3 px-8 rounded-xl shadow-sm transition-colors disabled:opacity-70"
                        >
                            {isUpdating ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </form>
            </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
