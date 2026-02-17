import React, { useState } from 'react';
import { authApi } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';
import {
    Lock, Mail, User, Building2, ArrowRight, ArrowLeft,
    Loader2, Layout, CheckCircle2, Users, Plus, X, Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

const Register = () => {
    const [step, setStep] = useState(1);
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

    const progressValue = (step / 4) * 100;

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
            // 1. Register User & Company & Workspace with invitations
            await authApi.register({
                ...formData,
                invitations: invitedEmails
            });

            toast.success('Enterprise account and team registered successfully!');
            navigate('/login');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Registration failed.');
            toast.error('Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden p-4">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]"></div>

                {/* Grid Overlay */}
                <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="white" strokeWidth="1" fill="none" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                </svg>
            </div>

            <Card className="w-full max-w-lg relative z-10 shadow-2xl border-white/10 bg-white/5 backdrop-blur-xl transition-all">
                <CardHeader className="space-y-4 border-b border-white/5 pb-6">
                    <div className="flex justify-between items-center">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl font-bold tracking-tight text-white font-display">
                                {step === 1 && "Account Admin"}
                                {step === 2 && "Company Profile"}
                                {step === 3 && "Workspace Setup"}
                                {step === 4 && "Invite Team"}
                            </CardTitle>
                            <CardDescription className="text-slate-400">
                                Step {step} of 4: {
                                    step === 1 ? "Personal Details" :
                                        step === 2 ? "Enterprise Info" :
                                            step === 3 ? "Initial Workspace" : "Collaborators"
                                }
                            </CardDescription>
                        </div>
                        <div className="h-12 w-12 bg-blue-600/20 rounded-2xl flex items-center justify-center text-blue-400 border border-blue-500/30">
                            {step === 1 && <User className="w-6 h-6" />}
                            {step === 2 && <Building2 className="w-6 h-6" />}
                            {step === 3 && <Layout className="w-6 h-6" />}
                            {step === 4 && <Users className="w-6 h-6" />}
                        </div>
                    </div>
                    {/* Custom Progress Bar */}
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                            style={{ width: `${progressValue}%` }}
                        />
                    </div>
                </CardHeader>

                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-sm rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="transition-all duration-300 min-h-[300px]">
                            {step === 1 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="full_name" className="text-slate-300 font-medium">Legal Full Name</Label>
                                        <div className="relative group">
                                            <User className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                            <Input
                                                id="full_name"
                                                name="full_name"
                                                placeholder="John Doe"
                                                required
                                                className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.full_name}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-slate-300 font-medium">Work Email</Label>
                                        <div className="relative group">
                                            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                            <Input
                                                id="email"
                                                name="email"
                                                type="email"
                                                placeholder="john@company.com"
                                                required
                                                className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.email}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-slate-300 font-medium">Secure Password</Label>
                                        <div className="relative group">
                                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                            <Input
                                                id="password"
                                                name="password"
                                                type="password"
                                                required
                                                className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.password}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="company_name" className="text-slate-300 font-medium">Company Name</Label>
                                        <div className="relative group">
                                            <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                            <Input
                                                id="company_name"
                                                name="company_name"
                                                placeholder="Acme Global Inc."
                                                required
                                                className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.company_name}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="logo_upload" className="text-slate-300 font-medium">Company Logo</Label>
                                        <div className="flex items-center gap-4">
                                            <div className="h-16 w-16 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center overflow-hidden shrink-0">
                                                {formData.logo_url ? (
                                                    <img src={formData.logo_url} alt="Logo Preview" className="h-full w-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-8 w-8 text-slate-500" />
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
                                                    className="cursor-pointer inline-flex items-center px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg text-sm text-white font-medium transition-colors"
                                                >
                                                    <Upload className="mr-2 h-4 w-4" />
                                                    {formData.logo_url ? 'Change Logo' : 'Upload Logo'}
                                                </label>
                                                <p className="text-[10px] text-slate-400 mt-2">
                                                    Recommended: Square PNG or JPG, max 2MB.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="industry" className="text-slate-300 font-medium">Industry</Label>
                                            <Input
                                                id="industry"
                                                name="industry"
                                                placeholder="Tech, Finance..."
                                                className="h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.industry}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="website" className="text-slate-300 font-medium">Website</Label>
                                            <Input
                                                id="website"
                                                name="website"
                                                placeholder="acme.com"
                                                className="h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.website}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="workspace_name" className="text-slate-300 font-medium">First Workspace Name</Label>
                                        <div className="relative group">
                                            <Layout className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                            <Input
                                                id="workspace_name"
                                                name="workspace_name"
                                                placeholder="e.g. Finance, Marketing, Sales"
                                                required
                                                className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                value={formData.workspace_name}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20 flex gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                                            <p className="text-xs text-blue-200 leading-relaxed">
                                                Workspaces help you organize datasets and reports by department or project.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="invites" className="text-slate-300 font-medium">Invite Team Members</Label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1 group">
                                                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                                <Input
                                                    id="invites"
                                                    type="email"
                                                    placeholder="teammate@example.com"
                                                    className="pl-10 h-11 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus:bg-white/10 focus:border-blue-500/50 transition-all font-medium"
                                                    value={currentInvite}
                                                    onChange={(e) => setCurrentInvite(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInvite())}
                                                />
                                            </div>
                                            <Button type="button" onClick={addInvite} size="icon" className="h-11 w-11 bg-blue-600 hover:bg-blue-500 text-white border border-white/10">
                                                <Plus size={18} />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-xs text-slate-400 uppercase tracking-wider font-bold">Pending Invitations</Label>
                                        {invitedEmails.length === 0 ? (
                                            <div className="h-32 rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-slate-500 space-y-2 bg-white/[0.02]">
                                                <Users size={24} className="opacity-50" />
                                                <p className="text-xs">No invites added yet</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                                                {invitedEmails.map(email => (
                                                    <div key={email} className="flex items-center gap-2 bg-blue-500/20 text-blue-200 px-3 py-1.5 rounded-full text-xs font-medium border border-blue-500/30">
                                                        {email}
                                                        <button type="button" onClick={() => removeInvite(email)} className="hover:text-white hover:bg-blue-500/50 rounded-full p-0.5 transition-colors">
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 flex items-center justify-center">
                                        <p className="text-[10px] text-slate-400 text-center">
                                            By inviting team members, they will receive an email to join your organization as Admins.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-4 border-t border-white/5">
                            {step > 1 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={prevStep}
                                    className="flex-1 h-11 bg-transparent border-white/10 text-white hover:bg-white/10 hover:text-white"
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                            )}

                            {step < 4 ? (
                                <Button
                                    type="button"
                                    className="flex-[2] h-11 shadow-lg shadow-blue-900/20 bg-blue-600 hover:bg-blue-500 text-white font-semibold border border-white/10"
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
                                        className="flex-1 h-11 text-slate-400 hover:text-white hover:bg-white/10"
                                        disabled={loading}
                                    >
                                        Skip & Build
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="flex-[2] h-11 shadow-lg shadow-blue-900/20 bg-blue-600 hover:bg-blue-500 text-white font-bold border border-white/10"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Finalizing...
                                            </>
                                        ) : (
                                            <>
                                                Send & Finish <CheckCircle2 className="ml-2 h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pt-0 bg-transparent">
                    <div className="text-sm text-center text-slate-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-blue-400 hover:text-blue-300 transition-colors hover:underline underline-offset-4">
                            Sign In
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Register;
