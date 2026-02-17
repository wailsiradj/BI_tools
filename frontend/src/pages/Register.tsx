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
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 relative overflow-hidden p-4">
            {/* Subtle Texture */}
            <div className="absolute inset-0 z-0 opacity-[0.4]" style={{ backgroundImage: 'radial-gradient(#e4e4e7 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

            <Card className="w-full max-w-lg relative z-10 shadow-xl shadow-zinc-200/50 border-zinc-200 bg-white animate-in fade-in zoom-in-95 duration-500">
                <CardHeader className="space-y-4 border-b border-zinc-100 pb-6">
                    <div className="flex justify-between items-center">
                        <div className="space-y-1">
                            <CardTitle className="text-xl font-bold tracking-tight text-zinc-900 font-display">
                                {step === 1 && "Account Admin"}
                                {step === 2 && "Company Profile"}
                                {step === 3 && "Workspace Setup"}
                                {step === 4 && "Invite Team"}
                            </CardTitle>
                            <CardDescription className="text-zinc-500">
                                Step {step} of 4: {
                                    step === 1 ? "Personal Details" :
                                        step === 2 ? "Enterprise Info" :
                                            step === 3 ? "Initial Workspace" : "Collaborators"
                                }
                            </CardDescription>
                        </div>
                        <div className="h-10 w-10 bg-zinc-100 rounded-lg flex items-center justify-center text-zinc-900 border border-zinc-200">
                            {step === 1 && <User className="w-5 h-5" />}
                            {step === 2 && <Building2 className="w-5 h-5" />}
                            {step === 3 && <Layout className="w-5 h-5" />}
                            {step === 4 && <Users className="w-5 h-5" />}
                        </div>
                    </div>
                    {/* Progress Bar */}
                    <div className="h-1 w-full bg-zinc-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-zinc-900 transition-all duration-500 ease-out"
                            style={{ width: `${progressValue}%` }}
                        />
                    </div>
                </CardHeader>

                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                {error}
                            </div>
                        )}

                        <div className="transition-all duration-300 min-h-[300px]">
                            {step === 1 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="full_name" className="text-zinc-700 font-medium">Full Name</Label>
                                        <Input
                                            id="full_name"
                                            name="full_name"
                                            placeholder="John Doe"
                                            required
                                            className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                            value={formData.full_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-zinc-700 font-medium">Work Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="john@company.com"
                                            required
                                            className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-zinc-700 font-medium">Password</Label>
                                        <Input
                                            id="password"
                                            name="password"
                                            type="password"
                                            required
                                            className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                            value={formData.password}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="company_name" className="text-zinc-700 font-medium">Company Name</Label>
                                        <Input
                                            id="company_name"
                                            name="company_name"
                                            placeholder="Acme Global Inc."
                                            required
                                            className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                            value={formData.company_name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="logo_upload" className="text-zinc-700 font-medium">Company Logo</Label>
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
                                                {formData.logo_url ? (
                                                    <img src={formData.logo_url} alt="Logo Preview" className="h-full w-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-6 w-6 text-zinc-400" />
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
                                                    className="cursor-pointer inline-flex items-center px-4 py-2 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-md text-sm text-zinc-700 font-medium transition-colors shadow-sm"
                                                >
                                                    <Upload className="mr-2 h-3 w-3" />
                                                    {formData.logo_url ? 'Change Logo' : 'Upload Logo'}
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="industry" className="text-zinc-700 font-medium">Industry</Label>
                                            <Input
                                                id="industry"
                                                name="industry"
                                                placeholder="Tech, Finance..."
                                                className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                                value={formData.industry}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="website" className="text-zinc-700 font-medium">Website</Label>
                                            <Input
                                                id="website"
                                                name="website"
                                                placeholder="acme.com"
                                                className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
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
                                        <Label htmlFor="workspace_name" className="text-zinc-700 font-medium">First Workspace Name</Label>
                                        <Input
                                            id="workspace_name"
                                            name="workspace_name"
                                            placeholder="e.g. Finance, Marketing, Sales"
                                            required
                                            className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                            value={formData.workspace_name}
                                            onChange={handleChange}
                                        />
                                        <div className="mt-4 p-3 bg-zinc-50 rounded-lg border border-zinc-200 flex gap-3">
                                            <CheckCircle2 className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                                            <p className="text-xs text-zinc-500 leading-relaxed">
                                                Workspaces help you organize datasets and reports by department or project.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="invites" className="text-zinc-700 font-medium">Invite Team Members</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                id="invites"
                                                type="email"
                                                placeholder="teammate@example.com"
                                                className="h-10 bg-white border-zinc-200 text-zinc-900 focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900"
                                                value={currentInvite}
                                                onChange={(e) => setCurrentInvite(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInvite())}
                                            />
                                            <Button type="button" onClick={addInvite} size="icon" className="h-10 w-10 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md">
                                                <Plus size={16} />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Pending Invitations</Label>
                                        {invitedEmails.length === 0 ? (
                                            <div className="h-32 rounded-lg border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center text-zinc-400 space-y-2 bg-zinc-50/50">
                                                <Users size={20} className="opacity-50" />
                                                <p className="text-xs">No invites added yet</p>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-zinc-200">
                                                {invitedEmails.map(email => (
                                                    <div key={email} className="flex items-center gap-2 bg-zinc-100 text-zinc-700 px-3 py-1 rounded-full text-xs font-medium border border-zinc-200">
                                                        {email}
                                                        <button type="button" onClick={() => removeInvite(email)} className="hover:text-red-600 hover:bg-red-50 rounded-full p-0.5 transition-colors">
                                                            <X size={12} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-4 border-t border-zinc-100">
                            {step > 1 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={prevStep}
                                    className="flex-1 h-10 border-zinc-200 hover:bg-zinc-50 text-zinc-700"
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                            )}

                            {step < 4 ? (
                                <Button
                                    type="button"
                                    className="flex-[2] h-10 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold shadow-sm"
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
                                        className="flex-1 h-10 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                                        disabled={loading}
                                    >
                                        Skip
                                    </Button>
                                    <Button
                                        type="submit"
                                        className="flex-[2] h-10 bg-zinc-900 hover:bg-zinc-800 text-white font-bold shadow-sm"
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Processing...
                                            </>
                                        ) : (
                                            <>
                                                Finish <CheckCircle2 className="ml-2 h-4 w-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 pt-0 bg-transparent">
                    <div className="text-sm text-center text-zinc-500">
                        Already have an account?{' '}
                        <Link to="/login" className="font-semibold text-zinc-900 hover:text-black transition-colors hover:underline underline-offset-4">
                            Log in here
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Register;
