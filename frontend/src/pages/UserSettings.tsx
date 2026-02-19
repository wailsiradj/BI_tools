import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '../store/authStore';
import {
    User, Shield, Bell, Key, Eye, EyeOff, Save, Camera, Palette, Monitor
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { authApi } from '../services/api';
import { toast } from 'sonner';

const UserSettings = () => {
    const user = useAuthStore((state) => state.user);
    const setUser = useAuthStore((state) => state.setUser);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Profile State
    const [profileData, setProfileData] = useState({
        full_name: user?.full_name || '',
        email: user?.email || '',
    });

    // Password State
    const [passwords, setPasswords] = useState({
        current: '',
        new: '',
        confirm: '',
    });

    const handleUpdateProfile = async () => {
        try {
            setLoading(true);
            const { data } = await authApi.updateMe(profileData);
            setUser(data);
            toast.success('Profile updated successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.detail || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            return toast.error('New passwords do not match');
        }
        try {
            setLoading(true);
            await authApi.updateMe({ password: passwords.new });
            setPasswords({ current: '', new: '', confirm: '' });
            toast.success('Password updated successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.detail || 'Failed to update password');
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
                        Personal Account
                    </Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                    Account Settings
                </h1>
                <p className="text-zinc-500 font-medium max-w-2xl">
                    Manage your personal information, security preferences, and interface appearance.
                </p>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="bg-zinc-100 p-1 rounded-lg h-auto flex-wrap gap-1">
                    <TabsTrigger value="profile" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2 hover:bg-white/50 transition-all">
                        <User size={14} className="mr-2" /> Profile
                    </TabsTrigger>
                    <TabsTrigger value="security" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2 hover:bg-white/50 transition-all">
                        <Shield size={14} className="mr-2" /> Security
                    </TabsTrigger>
                    <TabsTrigger value="appearance" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2 hover:bg-white/50 transition-all">
                        <Palette size={14} className="mr-2" /> Appearance
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2 hover:bg-white/50 transition-all">
                        <Bell size={14} className="mr-2" /> Notifications
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-6">
                    <Card className="border-zinc-200 bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Personal Information</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Update your profile details and contact information.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Avatar */}
                            <div className="flex items-center gap-6">
                                <div className="relative group">
                                    <div className="w-20 h-20 rounded-xl bg-zinc-100 flex items-center justify-center text-2xl font-black text-zinc-900 border border-zinc-200 shadow-sm group-hover:bg-zinc-200 transition-colors">
                                        {user?.full_name?.charAt(0) || 'U'}
                                    </div>
                                    <button className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all ring-2 ring-white">
                                        <Camera size={14} />
                                    </button>
                                </div>
                                <div>
                                    <h3 className="font-bold text-zinc-900 text-lg">{user?.full_name || 'User'}</h3>
                                    <p className="text-xs text-zinc-500 font-medium mb-2">{user?.email || 'user@company.com'}</p>
                                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest bg-zinc-50 border-zinc-200 text-zinc-600">Administrator</Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Full Name</Label>
                                    <Input
                                        value={profileData.full_name}
                                        onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                                        className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Email Address</Label>
                                    <Input
                                        value={profileData.email}
                                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                                        type="email"
                                        className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Job Title</Label>
                                    <Input placeholder="e.g. Data Engineer" className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900" />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Department</Label>
                                    <Input placeholder="e.g. Analytics" className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900" />
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-zinc-100">
                                <Button
                                    onClick={handleUpdateProfile}
                                    disabled={loading}
                                    className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-11 px-6 rounded-lg transition-all active:scale-95 shadow-lg shadow-zinc-900/10"
                                >
                                    <Save size={16} className="mr-2" /> {loading ? 'Saving...' : 'Save Personal Details'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                    <Card className="border-zinc-200 bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Security & Credentials</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Update your password and manage account security.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-8">
                            <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-md">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Current Password</Label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={passwords.current}
                                            onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                                            className="h-11 bg-white border-zinc-200 rounded-lg pr-12 focus:ring-zinc-900"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">New Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={passwords.new}
                                        onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                                        className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold text-zinc-500 mb-1 block">Confirm New Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={passwords.confirm}
                                        onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                                        className="h-11 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-11 rounded-lg transition-all active:scale-[0.98]"
                                >
                                    <Key size={16} className="mr-2" /> {loading ? 'Updating...' : 'Update Password'}
                                </Button>
                            </form>

                            <div className="pt-6 border-t border-zinc-100">
                                <h4 className="text-sm font-bold text-zinc-900 mb-4 flex items-center gap-2">
                                    <Monitor size={16} className="text-zinc-400" />
                                    Active Authentication Sessions
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-white border border-zinc-200 flex items-center justify-center text-zinc-500">
                                                <Monitor size={20} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-zinc-900">Current Device</p>
                                                <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-tight">Windows • Chrome • Last active now</p>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 border-emerald-200 bg-emerald-50 px-3">ACTIVE</Badge>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Appearance Tab */}
                <TabsContent value="appearance" className="space-y-6">
                    <Card className="border-zinc-200 bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Platform Aesthetics</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Choose your preferred visual theme for the platform.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl">
                                {[
                                    { id: 'light', label: 'Light', icon: <div className="w-6 h-6 rounded bg-zinc-900" />, active: true },
                                    { id: 'dark', label: 'Dark', icon: <div className="w-6 h-6 rounded bg-white shadow-sm" />, active: false },
                                    { id: 'system', label: 'System', icon: <Monitor size={20} className="text-zinc-500" />, active: false },
                                ].map((theme) => (
                                    <button
                                        key={theme.id}
                                        className={cn(
                                            "flex flex-col items-center gap-4 p-5 rounded-xl border-2 transition-all group",
                                            theme.active
                                                ? "border-zinc-900 bg-zinc-50 ring-4 ring-zinc-900/5 shadow-md"
                                                : "border-zinc-100 bg-white hover:border-zinc-200 hover:shadow-sm"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-full h-24 rounded-lg flex items-center justify-center transition-transform group-hover:scale-105 duration-300",
                                            theme.id === 'light' && "bg-zinc-100 border border-zinc-200",
                                            theme.id === 'dark' && "bg-zinc-900 border border-zinc-800",
                                            theme.id === 'system' && "bg-gradient-to-br from-zinc-50 to-zinc-900 border border-zinc-200"
                                        )}>
                                            {theme.icon}
                                        </div>
                                        <span className={cn(
                                            "text-xs font-bold tracking-tight transition-colors",
                                            theme.active ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600"
                                        )}>{theme.label}</span>
                                    </button>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card className="border-zinc-200 bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Communication Preferences</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Stay informed about your data pipelines and workspace activity.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {[
                                { label: 'Pipeline Completions', desc: 'Get notified when a pipeline finishes execution' },
                                { label: 'Pipeline Failures', desc: 'Alert when a pipeline encounters an error' },
                                { label: 'Data Source Disconnections', desc: 'Notification when a data source goes offline' },
                                { label: 'New Team Members', desc: 'When someone joins your workspace' },
                                { label: 'System Updates', desc: 'Platform maintenance and feature updates' },
                            ].map((pref, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-zinc-50 transition-all border border-transparent hover:border-zinc-100">
                                    <div className="space-y-0.5">
                                        <p className="text-sm font-bold text-zinc-900">{pref.label}</p>
                                        <p className="text-xs text-zinc-500 font-medium">{pref.desc}</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" defaultChecked={i < 3} className="sr-only peer" />
                                        <div className="w-11 h-6 bg-zinc-200 peer-focus:ring-2 peer-focus:ring-zinc-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:start-[3px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-900" />
                                    </label>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default UserSettings;
