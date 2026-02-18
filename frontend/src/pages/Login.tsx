import React, { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, BarChart3, Shield, Zap, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const login = useAuthStore((state) => state.login);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const params = new URLSearchParams();
            params.append('username', email);
            params.append('password', password);

            const { data: tokenData } = await authApi.login(params);
            localStorage.setItem('token', tokenData.access_token);
            const { data: userData } = await authApi.me();
            login(tokenData.access_token, userData);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-zinc-950">
            {/* Left Panel — Branding */}
            <div className="hidden lg:flex lg:w-[480px] xl:w-[520px] flex-col justify-between p-12 relative overflow-hidden">
                {/* Background gradient layers */}
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:32px_32px]" />
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px]" />

                {/* Logo & Brand */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-white/10">
                            <BarChart3 className="h-5 w-5 text-zinc-900" />
                        </div>
                        <span className="text-xl font-black text-white tracking-tight">InsightBI</span>
                    </div>
                    <p className="text-zinc-500 text-sm font-medium mt-1">Enterprise Intelligence Platform</p>
                </div>

                {/* Feature highlights */}
                <div className="relative z-10 space-y-8">
                    <div>
                        <h2 className="text-3xl font-black text-white tracking-tight leading-tight mb-4">
                            Turn your data<br />into decisions.
                        </h2>
                        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
                            Connect, clean, visualize, and share — all from one unified business intelligence platform built for modern teams.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {[
                            { icon: Shield, title: 'Enterprise-grade security', desc: 'SOC 2 compliant, end-to-end encryption' },
                            { icon: Zap, title: 'Real-time analytics', desc: 'Sub-second query performance on any dataset' },
                            { icon: BarChart3, title: '50+ visualization types', desc: 'From simple charts to complex dashboards' },
                        ].map((feature, i) => (
                            <div key={i} className="flex items-start gap-4 group">
                                <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/10 transition-colors">
                                    <feature.icon className="h-4 w-4 text-zinc-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-zinc-200">{feature.title}</p>
                                    <p className="text-xs text-zinc-500">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="relative z-10">
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">
                        Secure Access • Encrypted • v2.1.0
                    </p>
                </div>
            </div>

            {/* Right Panel — Login Form */}
            <div className="flex-1 flex items-center justify-center bg-white relative">
                {/* Subtle pattern */}
                <div className="absolute inset-0 opacity-[0.3]" style={{ backgroundImage: 'radial-gradient(#e4e4e7 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />

                <div className="w-full max-w-[420px] px-6 relative z-10 animate-in fade-in slide-in-from-right-4 duration-600">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-lg">
                            <BarChart3 className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-black text-zinc-900 tracking-tight">InsightBI</span>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-black text-zinc-900 tracking-tight">Welcome back</h1>
                        <p className="text-zinc-500 mt-1.5 text-sm">Sign in to your account to continue</p>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="space-y-3 mb-6">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700 font-semibold transition-all rounded-xl shadow-sm"
                        >
                            <svg className="mr-3 h-4 w-4" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                            Continue with Google
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full h-11 bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700 font-semibold transition-all rounded-xl shadow-sm"
                        >
                            <svg className="mr-3 h-4 w-4" viewBox="0 0 24 24" fill="#0A66C2">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                            </svg>
                            Continue with LinkedIn
                        </Button>
                    </div>

                    {/* Divider */}
                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-zinc-200" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white px-4 text-xs font-medium text-zinc-400 uppercase tracking-wider">or continue with email</span>
                        </div>
                    </div>

                    {/* Email Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-3.5 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                {error}
                            </div>
                        )}
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider pl-1">Email Address</Label>
                                <div className="relative group">
                                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@company.com"
                                        required
                                        autoComplete="email"
                                        className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between pl-1">
                                    <Label htmlFor="password" title="password" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Password</Label>
                                    <a href="#" className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors">Forgot?</a>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        className="pl-11 pr-10 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-11 bg-zinc-950 hover:bg-zinc-900 text-white font-bold rounded-xl shadow-lg shadow-zinc-950/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Authenticating...
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </Button>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-zinc-500">
                            Don't have an account?{' '}
                            <Link to="/register" className="font-semibold text-zinc-900 hover:text-black transition-colors hover:underline underline-offset-4">
                                Create one free
                            </Link>
                        </p>
                    </div>

                    {/* Trust badges */}
                    <div className="mt-8 flex items-center justify-center gap-6 text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
                        <span className="flex items-center gap-1.5">
                            <Shield className="h-3 w-3" /> SSL Encrypted
                        </span>
                        <span className="w-1 h-1 rounded-full bg-zinc-200" />
                        <span>SOC 2 Compliant</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
