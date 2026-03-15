import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, ArrowRight, CheckCircle } from 'lucide-react';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await axios.post('/auth/forgot-password', { email });
            navigate('/verify-otp', { state: { email } });
        } catch (err) {
            setError(err.response?.data?.message || 'Error sending password reset email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-3xl shadow-xl shadow-pink-500/5 animate-in slide-in-from-bottom-8 duration-500 border border-pink-100">
            <div className="text-center mb-10">
                <h2 className="text-4xl font-black tracking-tight text-gray-900 mb-3">Forgot Password</h2>
                <p className="text-gray-500 font-medium">Enter your email and we will send you a reset link</p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm font-medium border border-red-100 flex items-center justify-center">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                    <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-pink-500 transition-colors" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:border-pink-500 focus:ring-2 focus:ring-pink-200 outline-none transition-all"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-70 flex justify-center items-center gap-2 mt-4 shadow-lg shadow-pink-200 hover:shadow-pink-300"
                >
                    {loading ? 'Sending link...' : 'Send Reset Link'}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                </button>

                <p className="text-center mt-8 text-gray-600 font-medium">
                    Remember your password?{' '}
                    <Link to="/login" className="text-pink-600 font-bold hover:underline underline-offset-4 decoration-2">
                        Sign in
                    </Link>
                </p>
            </form>
        </div>
    );
};

export default ForgotPassword;
