import React, { useState } from 'react';
import { authApi } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import {
    Lock, Mail, User, Building2, ArrowRight, ArrowLeft,
    Loader2, Layout, CheckCircle2, Users, Plus, X, Upload,
    BarChart3, Eye, EyeOff, Globe, Briefcase, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const steps = [
    { id: 1, title: 'Your Account', description: 'Personal details', icon: User },
    { id: 2, title: 'Company', description: 'Organization info', icon: Building2 },
    { id: 3, title: 'Workspace', description: 'First project', icon: Layout },
    { id: 4, title: 'Team', description: 'Invite members', icon: Users },
];

const Register = () => {
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        full_name: '',
        company_name: '',
        workspace_name: '',
        logo_url: '',
        industry: '',
        website: '',
    });
    const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
    const [currentInvite, setCurrentInvite] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addInvite = () => {
        if (currentInvite && !invitedEmails.includes(currentInvite)) {
            setInvitedEmails([...invitedEmails, currentInvite]);
            setCurrentInvite('');
        }
    };

    const removeInvite = (email: string) => {
        setInvitedEmails(invitedEmails.filter(e => e !== email));
    };

    const nextStep = () => {
        if (step === 1) {
            if (!formData.email || !formData.password || !formData.full_name) {
                toast.error('Please fill in all account details');
                return;
            }
        } else if (step === 2) {
            if (!formData.company_name) {
                toast.error('Please enter your company name');
                return;
            }
        } else if (step === 3) {
            if (!formData.workspace_name) {
                toast.error('Please enter a name for your first workspace');
                return;
            }
        }
        setStep(step + 1);
    };

    const prevStep = () => setStep(step - 1);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authApi.register({
                ...formData,
                invitations: invitedEmails
            });

            toast.success('Enterprise account registered successfully!');
            navigate('/login');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed.');
            toast.error('Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-zinc-950">
            {/* Left Sidebar — Step Navigation */}
            <div className="hidden lg:flex lg:w-[320px] xl:w-[360px] flex-col justify-between p-8 relative overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:32px_32px]" />
                <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/8 rounded-full blur-[100px]" />
                <div className="absolute bottom-0 left-0 w-56 h-56 bg-purple-500/8 rounded-full blur-[80px]" />

                {/* Logo */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-white/10">
                            <BarChart3 className="h-5 w-5 text-zinc-900" />
                        </div>
                        <span className="text-xl font-black text-white tracking-tight">InsightBI</span>
                    </div>
                </div>

                {/* Step Navigator */}
                <div className="relative z-10 -mt-8">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-6">Setup Progress</p>
                    <div className="space-y-1">
                        {steps.map((s, i) => {
                            const isCompleted = step > s.id;
                            const isCurrent = step === s.id;
                            const Icon = s.icon;

                            return (
                                <div key={s.id} className="relative">
                                    <button
                                        onClick={() => { if (isCompleted) setStep(s.id); }}
                                        className={`w-full flex items-center gap-4 p-3.5 rounded-xl transition-all duration-300 text-left ${isCurrent
                                            ? 'bg-white/10 border border-white/10 shadow-lg shadow-black/20'
                                            : isCompleted
                                                ? 'hover:bg-white/5 cursor-pointer'
                                                : 'opacity-40 cursor-default'
                                            }`}
                                    >
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 ${isCurrent
                                            ? 'bg-white text-zinc-900 shadow-md shadow-white/20'
                                            : isCompleted
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : 'bg-white/5 text-zinc-600 border border-white/10'
                                            }`}>
                                            {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-sm font-semibold truncate ${isCurrent ? 'text-white' : isCompleted ? 'text-zinc-300' : 'text-zinc-500'
                                                }`}>
                                                {s.title}
                                            </p>
                                            <p className={`text-[11px] truncate ${isCurrent ? 'text-zinc-400' : 'text-zinc-600'
                                                }`}>
                                                {s.description}
                                            </p>
                                        </div>
                                        {isCompleted && (
                                            <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                                        )}
                                    </button>

                                    {/* Connector line */}
                                    {i < steps.length - 1 && (
                                        <div className="absolute left-[30px] top-[52px] w-[2px] h-[12px]">
                                            <div className={`w-full h-full rounded-full transition-colors duration-500 ${step > s.id ? 'bg-emerald-500/50' : 'bg-white/10'
                                                }`} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Progress indicator */}
                    <div className="mt-8">
                        <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">
                            <span>Step {step} of 4</span>
                            <span>{Math.round((step / 4) * 100)}%</span>
                        </div>
                        <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-white/80 to-white rounded-full transition-all duration-700 ease-out"
                                style={{ width: `${(step / 4) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="relative z-10">
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-mono">
                        Encrypted • Free Forever Plan
                    </p>
                </div>
            </div>

            {/* Right Panel — Form Content */}
            <div className="flex-1 flex items-center justify-center bg-white relative overflow-y-auto">
                {/* Subtle pattern */}
                <div className="absolute inset-0 opacity-[0.3]" style={{ backgroundImage: 'radial-gradient(#e4e4e7 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />

                <div className="w-full max-w-[480px] px-6 py-12 relative z-10">
                    {/* Mobile logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center shadow-lg">
                            <BarChart3 className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-black text-zinc-900 tracking-tight">InsightBI</span>
                    </div>

                    {/* Mobile step indicator */}
                    <div className="lg:hidden mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            {steps.map((s) => (
                                <div
                                    key={s.id}
                                    className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= s.id ? 'bg-zinc-900' : 'bg-zinc-200'
                                        }`}
                                />
                            ))}
                        </div>
                        <p className="text-xs text-zinc-400 font-medium">Step {step} of 4</p>
                    </div>

                    {/* Dynamic Header */}
                    <div className="mb-8 animate-in fade-in duration-300">
                        <h1 className="text-2xl font-black text-zinc-900 tracking-tight">
                            {step === 1 && "Create your account"}
                            {step === 2 && "Tell us about your company"}
                            {step === 3 && "Set up your workspace"}
                            {step === 4 && "Invite your team"}
                        </h1>
                        <p className="text-zinc-500 mt-1.5 text-sm">
                            {step === 1 && "Start with your personal details for the admin account."}
                            {step === 2 && "This helps us customize your experience."}
                            {step === 3 && "Workspaces keep your projects organized."}
                            {step === 4 && "Collaboration is better together. You can skip this."}
                        </p>
                    </div>

                    {/* Social signup (only on step 1) */}
                    {step === 1 && (
                        <>
                            <div className="space-y-3 mb-6 animate-in fade-in duration-300">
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
                                    Sign up with Google
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full h-11 bg-white border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700 font-semibold transition-all rounded-xl shadow-sm"
                                >
                                    <svg className="mr-3 h-4 w-4" viewBox="0 0 24 24" fill="#0A66C2">
                                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                    </svg>
                                    Sign up with LinkedIn
                                </Button>
                            </div>
                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-zinc-200" />
                                </div>
                                <div className="relative flex justify-center">
                                    <span className="bg-white px-4 text-xs font-medium text-zinc-400 uppercase tracking-wider">or use email</span>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit}>
                        {error && (
                            <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Step 1: Account */}
                        {step === 1 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-1.5">
                                    <Label htmlFor="full_name" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Full Name</Label>
                                    <div className="relative group">
                                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                        <Input
                                            id="full_name"
                                            name="full_name"
                                            placeholder="John Doe"
                                            required
                                            autoComplete="name"
                                            className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                            value={formData.full_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Work Email</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="john@company.com"
                                            required
                                            autoComplete="email"
                                            className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Password</Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                        <Input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            placeholder="Min. 8 characters"
                                            autoComplete="new-password"
                                            className="pl-11 pr-10 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                            value={formData.password}
                                            onChange={handleChange}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Company */}
                        {step === 2 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-1.5">
                                    <Label htmlFor="company_name" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Company Name</Label>
                                    <div className="relative group">
                                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                        <Input
                                            id="company_name"
                                            name="company_name"
                                            placeholder="Acme Global Inc."
                                            required
                                            className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                            value={formData.company_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="logo_upload" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Company Logo</Label>
                                    <div className="flex items-center gap-4 p-4 bg-zinc-50/50 rounded-xl border border-zinc-200">
                                        <div className="h-14 w-14 rounded-xl border-2 border-dashed border-zinc-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                                            {formData.logo_url ? (
                                                <img src={formData.logo_url} alt="Logo Preview" className="h-full w-full object-cover rounded-lg" />
                                            ) : (
                                                <Building2 className="h-6 w-6 text-zinc-300" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                id="logo_upload"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        if (file.size > 2 * 1024 * 1024) {
                                                            toast.error("Logo must be under 2MB");
                                                            return;
                                                        }
                                                        const reader = new FileReader();
                                                        reader.onloadend = () => {
                                                            setFormData(prev => ({ ...prev, logo_url: reader.result as string }));
                                                        };
                                                        reader.readAsDataURL(file);
                                                    }
                                                }}
                                            />
                                            <label
                                                htmlFor="logo_upload"
                                                className="cursor-pointer inline-flex items-center px-4 py-2 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-lg text-sm text-zinc-700 font-semibold transition-colors shadow-sm"
                                            >
                                                <Upload className="mr-2 h-3.5 w-3.5" />
                                                {formData.logo_url ? 'Change Logo' : 'Upload Logo'}
                                            </label>
                                            <p className="text-[10px] text-zinc-400 mt-1.5">PNG, JPG up to 2MB</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="industry" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Industry</Label>
                                        <div className="relative group">
                                            <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                            <Input
                                                id="industry"
                                                name="industry"
                                                placeholder="Technology"
                                                className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                                value={formData.industry}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="website" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Website</Label>
                                        <div className="relative group">
                                            <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                            <Input
                                                id="website"
                                                name="website"
                                                placeholder="acme.com"
                                                className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                                value={formData.website}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Workspace */}
                        {step === 3 && (
                            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-1.5">
                                    <Label htmlFor="workspace_name" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Workspace Name</Label>
                                    <div className="relative group">
                                        <Layout className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                        <Input
                                            id="workspace_name"
                                            name="workspace_name"
                                            placeholder="e.g. Finance, Marketing, Engineering"
                                            required
                                            className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                            value={formData.workspace_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 flex gap-3">
                                    <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-semibold text-blue-900">What's a workspace?</p>
                                        <p className="text-xs text-blue-600/80 mt-0.5 leading-relaxed">
                                            Workspaces help you organize datasets, pipelines, and dashboards by department, project, or team. You can create more later.
                                        </p>
                                    </div>
                                </div>

                                {/* Quick picks */}
                                <div>
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2.5">Quick picks</p>
                                    <div className="flex flex-wrap gap-2">
                                        {['Marketing', 'Finance', 'Engineering', 'Sales', 'Operations', 'Analytics'].map(name => (
                                            <button
                                                key={name}
                                                type="button"
                                                onClick={() => setFormData(prev => ({ ...prev, workspace_name: name }))}
                                                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all border ${formData.workspace_name === name
                                                    ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                                                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
                                                    }`}
                                            >
                                                {name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Invite Team */}
                        {step === 4 && (
                            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-1.5">
                                    <Label htmlFor="invites" className="text-xs font-semibold text-zinc-600 uppercase tracking-wider">Team Member Email</Label>
                                    <div className="flex gap-2">
                                        <div className="relative group flex-1">
                                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                                            <Input
                                                id="invites"
                                                type="email"
                                                placeholder="teammate@company.com"
                                                className="pl-11 h-11 bg-zinc-50/50 border-zinc-200 text-zinc-900 focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all rounded-xl font-medium"
                                                value={currentInvite}
                                                onChange={(e) => setCurrentInvite(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInvite())}
                                            />
                                        </div>
                                        <Button type="button" onClick={addInvite} className="h-11 w-11 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl shrink-0 shadow-sm">
                                            <Plus size={18} />
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        Pending Invitations ({invitedEmails.length})
                                    </p>
                                    {invitedEmails.length === 0 ? (
                                        <div className="h-36 rounded-xl border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center text-zinc-400 space-y-2.5 bg-zinc-50/30">
                                            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
                                                <Users size={18} className="text-zinc-400" />
                                            </div>
                                            <p className="text-xs font-medium">No invites added yet</p>
                                            <p className="text-[10px] text-zinc-400">Add team members or skip this step</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2 max-h-40 overflow-y-auto">
                                            {invitedEmails.map(email => (
                                                <div key={email} className="flex items-center justify-between bg-zinc-50 px-4 py-2.5 rounded-xl border border-zinc-200 group hover:border-zinc-300 transition-colors">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-7 h-7 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600 uppercase">
                                                            {email.charAt(0)}
                                                        </div>
                                                        <span className="text-sm font-medium text-zinc-700">{email}</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeInvite(email)}
                                                        className="text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg p-1 transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        <X size={14} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex gap-3 mt-8">
                            {step > 1 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={prevStep}
                                    className="flex-1 h-11 border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-xl font-semibold"
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                            )}

                            {step < 4 ? (
                                <Button
                                    type="button"
                                    className={`${step === 1 ? 'w-full' : 'flex-[2]'} h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold shadow-lg shadow-zinc-900/20 rounded-xl transition-all active:scale-[0.98]`}
                                    onClick={nextStep}
                                >
                                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            ) : (
                                <div className="flex-[2] flex gap-3">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={handleSubmit}
                                        className="flex-1 h-11 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl"
                                        disabled={loading}
                                    >
                                        Skip
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="flex-[2] h-11 bg-zinc-900 hover:bg-zinc-800 text-white font-bold shadow-lg shadow-zinc-900/20 rounded-xl transition-all active:scale-[0.98]"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                Launch Platform <CheckCircle2 className="ml-2 h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </form>

                    {/* Footer */}
                    <div className="mt-8 text-center">
                        <p className="text-sm text-zinc-500">
                            Already have an account?{' '}
                            <Link to="/login" className="font-semibold text-zinc-900 hover:text-black transition-colors hover:underline underline-offset-4">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
