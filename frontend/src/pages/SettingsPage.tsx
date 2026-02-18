import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '../store/authStore';
import {
    User, Shield, Bell, Building2, Key, Eye, EyeOff, Save, Camera, Palette, Monitor
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SettingsPage = () => {
    const user = useAuthStore((state) => state.user);
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="space-y-1 pb-2">
                <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                        Configuration
                    </Badge>
                </div>
                <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                    Settings
                </h1>
                <p className="text-zinc-500 font-medium max-w-2xl">
                    Manage your account, company settings, and workspace preferences.
                </p>
            </div>

            <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="bg-zinc-100 p-1 rounded-lg h-auto flex-wrap">
                    <TabsTrigger value="profile" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2">
                        <User size={14} className="mr-2" /> Profile
                    </TabsTrigger>
                    <TabsTrigger value="company" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2">
                        <Building2 size={14} className="mr-2" /> Company
                    </TabsTrigger>
                    <TabsTrigger value="security" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2">
                        <Shield size={14} className="mr-2" /> Security
                    </TabsTrigger>
                    <TabsTrigger value="appearance" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2">
                        <Palette size={14} className="mr-2" /> Appearance
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="text-xs font-bold data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm rounded-md px-4 py-2">
                        <Bell size={14} className="mr-2" /> Notifications
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Personal Information</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Update your profile details and contact information.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Avatar */}
                            <div className="flex items-center gap-6">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-xl bg-zinc-100 flex items-center justify-center text-2xl font-black text-zinc-900 border border-zinc-200">
                                        {user?.full_name?.charAt(0) || 'U'}
                                    </div>
                                    <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-zinc-900 text-white flex items-center justify-center shadow-lg hover:bg-zinc-800 transition-colors">
                                        <Camera size={12} />
                                    </button>
                                </div>
                                <div>
                                    <h3 className="font-bold text-zinc-900">{user?.full_name || 'User'}</h3>
                                    <p className="text-xs text-zinc-500">{user?.email || 'user@company.com'}</p>
                                    <Badge variant="outline" className="mt-1 text-[10px] font-bold uppercase tracking-widest">Administrator</Badge>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Full Name</Label>
                                    <Input defaultValue={user?.full_name || ''} className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Email Address</Label>
                                    <Input defaultValue={user?.email || ''} type="email" className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Job Title</Label>
                                    <Input placeholder="e.g. Data Engineer" className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Department</Label>
                                    <Input placeholder="e.g. Analytics" className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <Button className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-lg">
                                    <Save size={14} className="mr-2" /> Save Changes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Company Tab */}
                <TabsContent value="company" className="space-y-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Company Information</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">View and manage your organization details.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-6 p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                <div className="w-16 h-16 rounded-lg bg-zinc-200 flex items-center justify-center overflow-hidden">
                                    {user?.company?.logo_url ? (
                                        <img src={user.company.logo_url} alt="Logo" className="w-full h-full object-cover" />
                                    ) : (
                                        <Building2 className="text-zinc-400" size={28} />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-zinc-900">{user?.company?.name || 'Company'}</h3>
                                    <p className="text-xs text-zinc-500">ID: {user?.company_id}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Company Name</Label>
                                    <Input defaultValue={user?.company?.name || ''} className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Industry</Label>
                                    <Input defaultValue={user?.company?.industry || ''} placeholder="e.g. Technology" className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Website</Label>
                                    <Input defaultValue={user?.company?.website || ''} placeholder="https://company.com" className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Logo URL</Label>
                                    <Input defaultValue={user?.company?.logo_url || ''} placeholder="https://..." className="h-10 bg-white border-zinc-200 rounded-lg" />
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <Button className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-lg">
                                    <Save size={14} className="mr-2" /> Save Changes
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Change Password</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Update your account password for enhanced security.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 max-w-md">
                            <form onSubmit={(e) => { e.preventDefault(); /* handle password update */ }} className="space-y-4">
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Current Password</Label>
                                    <div className="relative">
                                        <Input
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                            className="h-10 bg-white border-zinc-200 rounded-lg pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                                        >
                                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">New Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                        className="h-10 bg-white border-zinc-200 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Confirm New Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                        className="h-10 bg-white border-zinc-200 rounded-lg"
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <Button type="submit" className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-lg">
                                        <Key size={14} className="mr-2" /> Update Password
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Active Sessions</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Manage your active login sessions.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                                    <div className="flex items-center gap-3">
                                        <Monitor size={18} className="text-zinc-500" />
                                        <div>
                                            <p className="text-sm font-bold text-zinc-900">Current Session</p>
                                            <p className="text-[10px] text-zinc-400">Windows • Chrome • Last active now</p>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 border-emerald-200 bg-emerald-50">Active</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Appearance Tab */}
                <TabsContent value="appearance" className="space-y-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Theme Preferences</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Customize how the platform looks and feels.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-3 gap-4 max-w-lg">
                                <button className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-zinc-900 bg-zinc-50 transition-all">
                                    <div className="w-full h-16 rounded-lg bg-white border border-zinc-200 flex items-center justify-center">
                                        <div className="w-6 h-6 rounded bg-zinc-900" />
                                    </div>
                                    <span className="text-xs font-bold text-zinc-900">Light</span>
                                </button>
                                <button className="flex flex-col items-center gap-2 p-4 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-all">
                                    <div className="w-full h-16 rounded-lg bg-zinc-900 border border-zinc-700 flex items-center justify-center">
                                        <div className="w-6 h-6 rounded bg-white" />
                                    </div>
                                    <span className="text-xs font-bold text-zinc-500">Dark</span>
                                </button>
                                <button className="flex flex-col items-center gap-2 p-4 rounded-xl border border-zinc-200 hover:border-zinc-300 transition-all">
                                    <div className="w-full h-16 rounded-lg bg-gradient-to-br from-white to-zinc-900 border border-zinc-200 flex items-center justify-center">
                                        <Monitor size={20} className="text-zinc-500" />
                                    </div>
                                    <span className="text-xs font-bold text-zinc-500">System</span>
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="space-y-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader>
                            <CardTitle className="text-base font-bold text-zinc-900">Notification Preferences</CardTitle>
                            <CardDescription className="text-xs text-zinc-500">Choose what you want to be notified about.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[
                                { label: 'Pipeline Completions', desc: 'Get notified when a pipeline finishes execution' },
                                { label: 'Pipeline Failures', desc: 'Alert when a pipeline encounters an error' },
                                { label: 'Data Source Disconnections', desc: 'Notification when a data source goes offline' },
                                { label: 'New Team Members', desc: 'When someone joins your workspace' },
                                { label: 'System Updates', desc: 'Platform maintenance and feature updates' },
                            ].map((pref, i) => (
                                <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 transition-colors">
                                    <div>
                                        <p className="text-sm font-bold text-zinc-900">{pref.label}</p>
                                        <p className="text-xs text-zinc-500">{pref.desc}</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" defaultChecked={i < 3} className="sr-only peer" />
                                        <div className="w-9 h-5 bg-zinc-200 peer-focus:ring-2 peer-focus:ring-zinc-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-zinc-900" />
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

export default SettingsPage;
