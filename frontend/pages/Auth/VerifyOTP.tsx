import React, { useState, useEffect } from 'react';
import { KeyRound, ChevronLeft } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export const VerifyOTP: React.FC = () => {
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;
    const otpToken = location.state?.otpToken;

    useEffect(() => {
        if (!email || !otpToken) {
            navigate('/forgot-password');
        }
    }, [email, otpToken, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const data = await AuthService.verifyOtp(email, otp, otpToken);
            setMessage('OTP verified successfully!');
            setTimeout(() => {
                navigate('/reset-password-otp', { state: { email, resetAuthToken: data.resetAuthToken } });
            }, 1500);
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
                    <Link to="/forgot-password" className="inline-flex items-center text-sm font-semibold text-cyan-600 hover:text-cyan-800 transition-colors mb-6">
                        <ChevronLeft size={16} className="mr-1" />
                        Change Email
                    </Link>
                    <div className="p-3 bg-indigo-50 rounded-2xl w-fit mb-4">
                        <KeyRound className="w-8 h-8 text-indigo-600" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900">Verify OTP</h2>
                    <p className="text-gray-500 text-sm mt-2">
                        We've sent a 6-digit code to <span className="font-bold text-gray-800">{email}</span>.
                        Enter it below to continue.
                    </p>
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
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">6-Digit OTP</label>
                        <input
                            type="text"
                            required
                            maxLength={6}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-4 py-4 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 outline-none transition-all text-center text-2xl font-bold tracking-[0.5em]"
                            placeholder="000000"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading || otp.length !== 6}
                        className="w-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white font-bold py-3 rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Verifying...' : 'Verify OTP'}
                    </button>

                    <p className="text-center text-sm text-gray-500">
                        Didn't receive the code?{' '}
                        <button
                            type="button"
                            onClick={() => navigate('/forgot-password')}
                            className="text-cyan-600 font-semibold hover:text-cyan-800"
                        >
                            Resend
                        </button>
                    </p>
                </form>
            </div>
        </div>
    );
};
