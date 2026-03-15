import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, X, CheckCircle, Loader, Lock, IndianRupee, QrCode } from 'lucide-react';
import QRCode from 'react-qr-code';

const AdminDialog = ({ isOpen, onClose }) => {
  const [upiId, setUpiId] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState('');
  
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  
  const [activeTab, setActiveTab] = useState('settings'); // 'settings' or 'payouts'
  const [pendingPayouts, setPendingPayouts] = useState([]);
  const [globalCommission, setGlobalCommission] = useState(5);
  const [fetchingPayouts, setFetchingPayouts] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // itemId
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen && isVerified) {
      // Fetch current UPI ID and commission
      const fetchSettings = async () => {
        try {
          const res1 = await axios.get('/config/admin_upi_id');
          if (res1.data && res1.data.value) {
            setUpiId(res1.data.value);
          }
        } catch (error) {
           console.log('UPI ID not set yet or error fetching');
        }
        
        try {
          const res2 = await axios.get('/config/admin_commission');
          if (res2.data && res2.data.value) {
            setGlobalCommission(Number(res2.data.value));
          }
        } catch (error) {
           console.log('Commission not set yet or error fetching');
        }
      };
      fetchSettings();
    }
  }, [isOpen, isVerified]);

  const fetchPayouts = async () => {
    try {
      setFetchingPayouts(true);
      const res = await axios.get(`/admin/payouts?adminPin=${adminPin}`);
      setPendingPayouts(res.data);
    } catch (error) {
      console.log('Error fetching payouts', error);
      if (adminPin) {
          setMessage({ type: 'error', text: 'Error fetching payouts. Check PIN.' });
      }
    } finally {
      setFetchingPayouts(false);
    }
  };

  useEffect(() => {
    if (isOpen && isVerified && activeTab === 'payouts' && adminPin) {
      fetchPayouts();
    }
  }, [isOpen, isVerified, activeTab, adminPin]);

  useEffect(() => {
    if (!isOpen) {
      setIsVerified(false);
      setPassword('');
      setAdminPin('');
      setMessage({ type: '', text: '' });
      setActiveTab('settings');
      setPendingPayouts([]);
      setSearchTerm('');
      setOtpMode(false);
      setOtp('');
    }
  }, [isOpen]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (password === 'Nimesh@2552005') {
        setMessage({ type: '', text: '' });
        setLoading(true);
        // Step 1: Password was mathematically correct, trigger the email
        try {
            await axios.post('/admin/send-otp', { password });
            setOtpMode(true);
            setMessage({ type: 'success', text: 'OTP sent to your administrator email.' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to send OTP.' });
        } finally {
            setLoading(false);
        }
    } else {
      setMessage({ type: 'error', text: 'Incorrect Password' });
    }
  };

  const verifyOtp = async (e) => {
      e.preventDefault();
      setMessage({ type: '', text: '' });
      setLoading(true);
      try {
          await axios.post('/admin/verify-otp', { otp });
          // Fully verified
          setOtpMode(false);
          setIsVerified(true);
      } catch (error) {
          setMessage({ type: 'error', text: error.response?.data?.message || 'Invalid or Expired OTP' });
      } finally {
          setLoading(false);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await axios.put('/config/admin_upi_id', {
        value: upiId,
        adminPin
      });
      
      await axios.put('/config/admin_commission', {
        value: String(globalCommission),
        adminPin
      });
      
      setMessage({ type: 'success', text: 'Settings updated successfully!' });
      
      // Close after short delay
      setTimeout(() => {
        onClose();
        setMessage({ type: '', text: '' });
        setAdminPin('');
      }, 1500);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update. Check PIN.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (itemId) => {
    if (!adminPin) {
      setMessage({ type: 'error', text: 'Admin PIN required to verify action' });
      return;
    }
    setActionLoading(itemId);
    try {
      await axios.put(`/admin/payouts/${itemId}`, { adminPin });
      setPendingPayouts(prev => prev.filter(p => p._id !== itemId));
      setMessage({ type: 'success', text: 'Item marked as paid!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
       setMessage({ type: 'error', text: error.response?.data?.message || 'Error marking as paid' });
    } finally {
      setActionLoading(null);
    }
  };

  if (!isOpen) return null;

  if (!isVerified) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center gap-2 text-gray-900">
              <Lock className="h-5 w-5 text-pink-500" />
              <h2 className="text-xl font-bold">Admin Access</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={otpMode ? verifyOtp : handleVerify} className="p-6">
            {message.text && (
              <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                 {message.type === 'success' ? <CheckCircle className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                {message.text}
              </div>
            )}

            <div className="space-y-4">
              {!otpMode ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Enter Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter access password"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                      required
                    />
                  </div>
              ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Enter Verification Code (OTP)
                    </label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit code from email"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none text-center tracking-widest text-lg font-mono transition-all placeholder:text-gray-300 placeholder:text-sm placeholder:tracking-normal"
                      maxLength={6}
                      required
                    />
                    <p className="mt-2 text-xs text-center text-gray-500">
                        Check your email inbox (kirti99788@gmail.com). Code expires in 5 minutes.
                    </p>
                  </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex gap-3 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white text-sm font-medium rounded-xl shadow-sm shadow-pink-200 transition-colors flex items-center justify-center min-w-[100px] disabled:opacity-70"
              >
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : (otpMode ? 'Verify OTP' : 'Continue')}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <div className="flex items-center gap-2 text-gray-900">
            <ShieldAlert className="h-5 w-5 text-pink-500" />
            <h2 className="text-xl font-bold">Admin Dashboard</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="flex border-b border-gray-100 px-6 pt-2 shrink-0">
            <button 
                onClick={() => { setActiveTab('settings'); setMessage({type:'', text:''}); }}
                className={`pb-3 px-4 text-sm font-medium transition-colors ${activeTab === 'settings' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Admin Settings
            </button>
            <button 
                onClick={() => { setActiveTab('payouts'); setMessage({type:'', text:''}); }}
                className={`pb-3 px-4 text-sm font-medium transition-colors ${activeTab === 'payouts' ? 'border-b-2 border-pink-500 text-pink-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Pending Payouts
            </button>
        </div>

        <div className="overflow-y-auto w-full p-6 custom-scrollbar">
          {message.text && (
            <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-sm font-medium ${
              message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {message.type === 'success' ? <CheckCircle className="h-4 w-4 shrink-0" /> : <ShieldAlert className="h-4 w-4 shrink-0" />}
              {message.text}
            </div>
          )}

          {activeTab === 'settings' && (
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Payment UPI ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. admin@upi or 1234567890@ybl"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                      required
                    />
                    <p className="mt-1.5 text-xs text-gray-500">
                      This UPI ID will be used for platform payments.
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Global Commission Percentage (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={globalCommission}
                      onChange={(e) => setGlobalCommission(Number(e.target.value))}
                      placeholder="e.g. 5"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                      required
                    />
                    <p className="mt-1.5 text-xs text-gray-500">
                      This deduction will automatically apply to all newly sold items.
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Admin PIN
                    </label>
                    <input
                      type="password"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="Enter Admin PIN (try: 1234) required for Settings/Payouts"
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                      required
                    />
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white text-sm font-medium rounded-xl shadow-sm shadow-pink-200 transition-colors flex items-center justify-center min-w-[100px]"
                  >
                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Save Settings'}
                  </button>
                </div>
              </form>
          )}

          {activeTab === 'payouts' && (
              <div className="space-y-6">
                 {!adminPin && (
                     <div className="p-4 bg-orange-50 text-orange-800 rounded-xl flex gap-3 text-sm">
                         <Lock className="w-5 h-5 shrink-0" />
                         <p>Please enter your Admin PIN in the Settings tab first to view and manage payouts.</p>
                     </div>
                 )}
                 {adminPin && fetchingPayouts && (
                     <div className="flex justify-center py-8">
                         <Loader className="w-8 h-8 text-pink-500 animate-spin" />
                     </div>
                 )}
                 {adminPin && !fetchingPayouts && pendingPayouts.length === 0 && (
                     <div className="text-center py-8 text-gray-500">
                         No pending payouts at the moment.
                     </div>
                 )}
                 {adminPin && !fetchingPayouts && pendingPayouts.length > 0 && (
                     <div className="mb-4">
                        <input
                            type="text"
                            placeholder="Search by Item Number (e.g. ITM-) or Title..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400"
                        />
                     </div>
                 )}
                 
                 {adminPin && !fetchingPayouts && pendingPayouts
                     .filter(item => 
                         (item.itemNumber && item.itemNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (item.title && item.title.toLowerCase().includes(searchTerm.toLowerCase()))
                     )
                     .map(item => {
                     const commissionRate = item.commission_percentage || 0;
                     const deduction = item.commission_amount || 0;
                     const finalAmount = Math.max(0, item.seller_payout_amount || item.price);
                     const sellerUpi = item.sellerId?.upiId || '';
                     const sellerName = item.sellerId?.name || 'Seller';
                     
                     // Format logic for standard UPI QR string
                     const upiString = sellerUpi 
                        ? `upi://pay?pa=${sellerUpi}&pn=${encodeURIComponent(sellerName)}&am=${finalAmount}&cu=INR`
                        : '';

                     return (
                         <div key={item._id} className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm flex flex-col md:flex-row gap-6">
                            <div className="flex-1 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                           <h3 className="font-semibold text-gray-900 line-clamp-1">{item.title}</h3>
                                           {item.itemNumber && (
                                              <span className="bg-pink-50 text-pink-600 px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider border border-pink-100">
                                                  {item.itemNumber}
                                              </span>
                                           )}
                                        </div>
                                        <p className="text-sm text-gray-500">Seller: {sellerName}</p>
                                        <p className="text-sm text-gray-500">UPI: {sellerUpi || <span className="text-red-500 font-medium">Not provided</span>}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-gray-900 border border-gray-100 rounded-lg px-2 py-1 bg-gray-50">₹{item.price}</p>
                                        <p className="text-xs text-gray-500 mt-1">Sale Price</p>
                                    </div>
                                </div>
                                
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                            Commission Deducted ({commissionRate}%)
                                        </label>
                                        <div className="flex items-center gap-1 bg-white border border-red-200 text-red-600 px-3 py-2 rounded-lg font-medium">
                                            <IndianRupee className="w-3 h-3" />
                                            {deduction.toFixed(2)}
                                        </div>
                                    </div>
                                    
                                    <div>
                                         <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                                            Final Payout
                                        </label>
                                        <div className="flex items-center gap-1 bg-white border border-green-200 text-green-700 px-3 py-2 rounded-lg font-bold">
                                            <IndianRupee className="w-4 h-4" />
                                            {finalAmount.toFixed(2)}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    disabled={actionLoading === item._id}
                                    onClick={() => handleMarkPaid(item._id)}
                                    className="w-full py-2.5 bg-gray-900 hover:bg-black text-white text-sm font-medium rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {actionLoading === item._id ? <Loader className="w-4 h-4 animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Mark as Paid </>}
                                </button>
                            </div>

                            <div className="flex flex-col items-center justify-center md:border-l md:border-gray-100 md:pl-6 min-w-[160px]">
                                {sellerUpi && finalAmount > 0 ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="bg-white p-2 border border-gray-200 rounded-xl shadow-sm">
                                            <QRCode value={upiString} size={140} level="M" />
                                        </div>
                                        <a 
                                            href={upiString}
                                            className="w-full py-2 bg-pink-500 hover:bg-pink-600 text-white text-xs font-bold rounded-lg text-center transition-colors shadow-sm"
                                        >
                                            Pay via UPI App
                                        </a>
                                    </div>
                                ) : (
                                    <div className="w-[140px] h-[140px] bg-gray-100 rounded-xl border border-gray-200 border-dashed flex flex-col items-center justify-center text-gray-400 mb-2 p-4 text-center">
                                        <QrCode className="w-8 h-8 mb-2 opacity-50" />
                                        <span className="text-xs">Invalid UPI or Amount</span>
                                    </div>
                                )}
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Scan to Pay</span>
                            </div>
                         </div>
                     )
                 })}
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDialog;

