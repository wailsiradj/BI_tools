import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '../store/authStore';
import { Building2, Save, Globe, Activity } from 'lucide-react';
import { companyApi } from '../services/api';
import { toast } from 'sonner';

const CompanySettings = () => {
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const [loading, setLoading] = useState(false);

    // Company State
    const [companyData, setCompanyData] = useState({
        name: user?.company?.name || '',
        industry: user?.company?.industry || '',
        website: user?.company?.website || '',
        logo_url: user?.company?.logo_url || '',
    });

    const handleUpdateCompany = async () => {
        try {
            setLoading(true);
            const { data } = await companyApi.update(companyData);
            // Since user object contains company info, we update the user in store
            if (user) {
                setUser({ ...user, company: data });
            }
            toast.success('Company settings updated successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.detail || 'Failed to update company settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="space-y-1 pb-2">
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                        Organization Settings
                    </Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                    Company Configuration
                </h1>
                <p className="text-zinc-500 font-medium max-w-2xl">
                    Manage your organization identity, industry details, and global branding.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <Card className="border-zinc-200 bg-white shadow-sm overflow-hidden">
                    <div className="h-2 bg-zinc-900 w-full" />
                    <CardHeader>
                        <CardTitle className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                            <Building2 size={20} className="text-zinc-400" />
                            General Information
                        </CardTitle>
                        <CardDescription className="text-xs text-zinc-500">Update your company name, website, and industry category.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-6 p-6 bg-zinc-50 rounded-xl border border-zinc-200">
                            <div className="w-20 h-20 rounded-lg bg-white border border-zinc-200 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                                {user?.company?.logo_url ? (
                                    <img src={user.company.logo_url} alt="Logo" className="w-full h-full object-cover" />
                                ) : (
                                    <Building2 className="text-zinc-300" size={32} />
                                )}
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="font-bold text-lg text-zinc-900">{user?.company?.name || 'Company Name'}</h3>
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                                        <Globe size={12} /> {user?.company?.website || 'No website'}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-zinc-300" />
                                    <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                                        <Activity size={12} /> Active Organization
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Company Name</Label>
                                <Input
                                    value={companyData.name}
                                    onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                                    className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900 focus:border-zinc-900 font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Industry Sector</Label>
                                <Input
                                    value={companyData.industry}
                                    onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })}
                                    placeholder="e.g. Technology, Manufacturing"
                                    className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900 focus:border-zinc-900 font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Official Website</Label>
                                <Input
                                    value={companyData.website}
                                    onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
                                    placeholder="https://company.com"
                                    className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900 focus:border-zinc-900 font-medium"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Brand Logo URL</Label>
                                <Input
                                    value={companyData.logo_url}
                                    onChange={(e) => setCompanyData({ ...companyData, logo_url: e.target.value })}
                                    placeholder="https://path-to-logo.png"
                                    className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900 focus:border-zinc-900 font-medium"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-zinc-100">
                            <Button
                                onClick={handleUpdateCompany}
                                disabled={loading}
                                className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-11 px-6 rounded-lg shadow-lg shadow-zinc-900/10 transition-all active:scale-95"
                            >
                                <Save size={16} className="mr-2" /> {loading ? 'Updating...' : 'Update Company Profile'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Additional Company Settings can go here */}
                <Card className="border-zinc-200 bg-white shadow-sm border-dashed">
                    <CardContent className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-zinc-50 flex items-center justify-center">
                            <Building2 className="text-zinc-300" size={24} />
                        </div>
                        <div className="space-y-1">
                            <h4 className="font-bold text-zinc-900">Advanced Organization Controls</h4>
                            <p className="text-xs text-zinc-500 max-w-xs mx-auto">Enterprise features like custom domains, SSO, and audit logs will be available soon.</p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default CompanySettings;
