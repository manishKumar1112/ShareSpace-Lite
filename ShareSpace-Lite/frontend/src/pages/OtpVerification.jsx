import { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { KeyRound, ArrowRight } from 'lucide-react';

const OtpVerification = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    
    const location = useLocation();
    const navigate = useNavigate();
    
    // Support either state approach or getting it shortly after mount
    const [email, setEmail] = useState(location.state?.email || '');
    
    useEffect(() => {
        if (!email) {
            navigate('/forgot-password');
        }
    }, [email, navigate]);

    if (!email) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await axios.post('/auth/verify-otp', { email, otp });
            if (data.success) {
                navigate('/reset-password', { state: { email, otp } });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired OTP');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-3xl shadow-xl shadow-pink-500/5 animate-in slide-in-from-bottom-8 duration-500 border border-pink-100">
            <div className="text-center mb-10">
                <h2 className="text-4xl font-black tracking-tight text-gray-900 mb-3">Verify OTP</h2>
                <p className="text-gray-500 font-medium">We've sent a 6-digit code to <span className="font-bold text-gray-700">{email}</span></p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-medium border border-red-100 flex items-center justify-center">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">6-Digit Code</label>
                    <div className="relative group">
                        <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
                        <input
                            type="text"
                            maxLength="6"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all tracking-widest text-center text-2xl font-black"
                            placeholder="000000"
                            required
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-70 flex justify-center items-center gap-2 mt-4 shadow-lg shadow-pink-200 hover:shadow-pink-300"
                >
                    {loading ? 'Verifying...' : 'Verify Code'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
            </form>
            
            <p className="text-center mt-8 text-gray-600 font-medium">
                Didn't receive the email?{' '}
                <Link to="/forgot-password" className="text-pink-600 font-bold hover:underline underline-offset-4 decoration-2">
                    Try again
                </Link>
            </p>
        </div>
    );
};

export default OtpVerification;
