import React, { useState } from 'react';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { User } from '../../types';
import { AuthService } from '../../services/authService';
import { Link, useNavigate } from 'react-router-dom';

interface LoginProps {
    onLogin: (user: User, requireReset?: boolean) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = await AuthService.login(email, password);
            // Store token
            localStorage.setItem('token', data.token);
            onLogin(data.user, data.requirePasswordReset);
            // Navigation handled by parent or useEffect based on user state
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-600 flex items-center justify-center px-4 py-8">
            <div className="max-w-5xl w-full grid md:grid-cols-2 rounded-[32px] overflow-hidden shadow-2xl bg-white/10 backdrop-blur">
                <div className="relative bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.25),_transparent)] from-[#051735] via-[#08224f] to-[#0a1d40] text-white p-8 md:p-10 flex flex-col items-center justify-center text-center">
                    <div className="space-y-4">
                        <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight">Digital e-Logbook for Medical Students</h1>
                        <p className="text-white/70 text-base font-medium">
                            Experience the future of medical education documentation with our NMC-compliant e-Logbook. Streamline your learning journey with seamless digital records.
                        </p>
                    </div>
                    <div className="w-full flex justify-center">
                        <img src="assets/login page.png" alt="eLogbook" className="h-64:h-80 w-auto object-contain drop-shadow-2xl animate-float" />
                    </div>
                    <div className="flex flex-col items-center">
                        <img src="/assets/logo-dark.svg" alt="eLogbook" className="h-10 w-auto brightness-0 invert opacity-90" />
                        <p className="text-white/60 text-xs font-bold uppercase tracking-[0.3em]">
                            Product by - <a href="https://ctronicsinfotech.in" target="_blank" rel="noreferrer" className="text-white hover:text-cyan-400 underline underline-offset-4 decoration-white/20">ctronicsinfotech.in</a>
                        </p>
                    </div>
                </div>

                <div className="bg-white p-8 md:p-12 flex flex-col justify-center">
                    <div className="mb-8">
                        <p className="text-sm font-semibold text-cyan-600 uppercase tracking-[0.3em]">Welcome back</p>
                        <h2 className="text-3xl font-black text-gray-900 mt-2">Sign in to eLogbook</h2>
                        <p className="text-gray-500 text-sm mt-1">Use your institutional email to continue.</p>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-semibold">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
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
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-cyan-100 focus:border-cyan-400 outline-none transition-all text-sm pr-12"
                                    placeholder="Enter your password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <div className="flex justify-end mt-2">
                                <Link to="/forgot-password" className="text-xs font-semibold text-cyan-600 hover:text-cyan-800 transition-colors">
                                    Forgot Password?
                                </Link>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-white font-bold py-3 rounded-2xl shadow-lg shadow-indigo-100 hover:shadow-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Signing you in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-sm text-gray-500">
                        Need an account?{' '}
                        <Link to="/register" className="text-cyan-600 font-semibold hover:text-cyan-800">
                            Request onboarding
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};
