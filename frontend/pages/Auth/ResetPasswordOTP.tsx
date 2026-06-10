import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, Save } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { useNavigate, useLocation } from 'react-router-dom';

export const ResetPasswordOTP: React.FC = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;
    const resetAuthToken = location.state?.resetAuthToken;

    useEffect(() => {
        if (!email || !resetAuthToken) {
            navigate('/forgot-password');
        }
    }, [email, resetAuthToken, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            await AuthService.resetPasswordOtp(email, resetAuthToken, password);
            setMessage('Password reset successful!');
            setTimeout(() => {
                navigate('/login');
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
                    <div className="p-3 bg-teal-50 rounded-2xl w-fit mb-4">
                        <Lock className="w-8 h-8 text-teal-600" />
                    </div>
                    <h2 className="text-3xl font-black text-gray-900">New Password</h2>
                    <p className="text-gray-500 text-sm mt-2">Create a secure password for your account.</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-semibold">
                        {message} redirecting to login...
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">New Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-teal-100 focus:border-teal-400 outline-none transition-all text-sm pr-12"
                                placeholder="Min. 6 characters"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Confirm Password</label>
                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-teal-100 focus:border-teal-400 outline-none transition-all text-sm pr-12"
                                placeholder="Repeat password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-white font-bold py-3 rounded-2xl shadow-lg shadow-teal-100 hover:shadow-xl transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center mt-4"
                    >
                        {loading ? 'Updating...' : (
                            <>
                                <Save size={18} className="mr-2" />
                                Reset Password
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};
