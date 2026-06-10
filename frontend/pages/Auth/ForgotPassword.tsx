import React, { useState } from 'react';
import { Mail, ChevronLeft } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { Link, useNavigate } from 'react-router-dom';

export const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await AuthService.forgotPassword(email);
            setMessage(data.message);
            // Move to OTP verification after a short delay
            setTimeout(() => {
                navigate('/verify-otp', { state: { email, otpToken: data.otpToken } });
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-600 flex items-center justify-center px-4 py-8">
            <div className="max-w-md w-full bg-white rounded-[32px] overflow-hidden shadow-2xl p-8 md:p-10">
                <div className="mb-8">
                    <Link to="/login" className="inline-flex items-center text-sm font-semibold text-cyan-600 hover:text-cyan-800 transition-colors mb-6">
                        <ChevronLeft size={16} className="mr-1" />
                        Back to Login
                    </Link>
                    <div className="p-3 bg-cyan-50 rounded-2xl w-fit mb-4">
                        <Mail className="w-8 h-8 text-cyan-600" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900">Forgot Password?</h2>
                    <p className="text-gray-500 text-sm mt-2">Enter your email address and we'll send you a 6-digit OTP to reset your password.</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-semibold">
                        {message} redirecting...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 outline-none transition-all text-sm"
                            placeholder="your.name@institution.edu"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white font-bold py-3 rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                    </button>
                </form>
            </div>
        </div>
    );
};
