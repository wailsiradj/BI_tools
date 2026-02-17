import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { workspaceApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Globe, Users, Layout, Plus, ArrowRight, Loader2, ExternalLink, Activity, Network, Database, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const CompanyDashboard = () => {
    const [workspaces, setWorkspaces] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newWorkspaceName, setNewWorkspaceName] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const { user, setCurrentWorkspace } = useAuthStore();
    const navigate = useNavigate();

    const fetchWorkspaces = async () => {
        try {
            const response = await workspaceApi.list();
            setWorkspaces(response.data);
        } catch (error) {
            toast.error("Failed to load company workspaces");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkspaces();
    }, []);

    const handleCreateWorkspace = async () => {
        if (!newWorkspaceName.trim()) {
            toast.error("Please enter a workspace name");
            return;
        }

        setIsCreating(true);
        try {
            await workspaceApi.create({
                name: newWorkspaceName,
                company_id: user?.company_id || ''
            });
            toast.success("Workspace created successfully");
            setNewWorkspaceName('');
            setDialogOpen(false);
            fetchWorkspaces();
        } catch (error) {
            toast.error("Failed to create workspace");
        } finally {
            setIsCreating(false);
        }
    };

    const handleEnterWorkspace = (id: string) => {
        setCurrentWorkspace(id);
        navigate('/dashboard');
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* 1. Company Identity Header - Professional Dark */}
            <div className="relative rounded-xl overflow-hidden bg-zinc-900 text-white shadow-xl">
                {/* Subtle Texture */}
                <div className="absolute inset-0 z-0 opacity-10">
                    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid-pattern" width="32" height="32" patternUnits="userSpaceOnUse">
                                <path d="M0 32L32 0H16L0 16M32 32V16L16 32" stroke="white" strokeWidth="0.5" fill="none" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                    </svg>
                </div>

                <div className="relative z-10 p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-lg bg-white/5 backdrop-blur-sm shadow-inner ring-1 ring-white/10 flex items-center justify-center overflow-hidden">
                            {user?.company?.logo_url ? (
                                <img src={user.company.logo_url} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                                <Building2 className="text-zinc-400 w-8 h-8" />
                            )}
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-bold tracking-tight font-display text-white">{user?.company?.name || 'Enterprise'}</h1>
                                {user?.company?.website && (
                                    <a href={`https://${user.company.website}`} target="_blank" rel="noreferrer" className="p-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors text-zinc-400 hover:text-white">
                                        <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>
                            <div className="flex items-center gap-4 text-sm font-medium text-zinc-400">
                                <span className="flex items-center gap-2">
                                    <Globe size={14} className="text-zinc-500" />
                                    {user?.company?.industry || 'Technology'}
                                </span>
                                <span className="flex items-center gap-2">
                                    <Activity size={14} className="text-emerald-500" />
                                    Operational
                                </span>
                            </div>
                        </div>
                    </div>

                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" className="rounded-lg font-bold bg-white text-zinc-900 hover:bg-zinc-100 border border-transparent shadow-sm">
                                <Plus className="mr-2 h-5 w-5" /> New Digital Unit
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] rounded-xl border-zinc-200 bg-white text-zinc-900">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold">New Workspace</DialogTitle>
                                <DialogDescription className="text-zinc-500">
                                    Create a new digital unit for your organization.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6">
                                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2 block">Workspace Identity</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g. Finance Division"
                                    className="bg-white border-zinc-200 text-zinc-900 rounded-lg h-10 focus:ring-zinc-900"
                                    value={newWorkspaceName}
                                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                                />
                            </div>
                            <DialogFooter>
                                <Button className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-bold" onClick={handleCreateWorkspace} disabled={isCreating}>
                                    {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Create Unit'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* 2. Relationship Diagram / Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-zinc-200 shadow-sm bg-white relative overflow-hidden group hover:border-zinc-300 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Network size={80} className="text-black" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-zinc-900" /> Digital Units
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-zinc-900">{workspaces.length}</div>
                        <p className="text-xs text-zinc-500 mt-1">Active Workspaces</p>
                    </CardContent>
                </Card>

                <Card className="border-zinc-200 shadow-sm bg-white relative overflow-hidden group hover:border-zinc-300 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Users size={80} className="text-black" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-zinc-500" /> Network Size
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-zinc-900">1</div>
                        <p className="text-xs text-zinc-500 mt-1">Global Administrators</p>
                    </CardContent>
                </Card>

                <Card className="border-zinc-200 shadow-sm bg-white relative overflow-hidden group hover:border-zinc-300 transition-all">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Database size={80} className="text-black" />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Data Points
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-zinc-900">12k</div>
                        <p className="text-xs text-zinc-500 mt-1">Connected Entities</p>
                    </CardContent>
                </Card>
            </div>

            {/* 3. Workspace Ecosystem */}
            <div>
                <div className="flex items-center gap-3 mb-6">
                    <Cpu size={20} className="text-zinc-400" />
                    <h3 className="text-lg font-bold text-zinc-900 tracking-tight">Ecosystem Map</h3>
                    <div className="h-px bg-zinc-200 flex-1 ml-4" />
                </div>

                {loading ? (
                    <div className="h-64 flex flex-col items-center justify-center gap-4 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                        <Loader2 className="animate-spin text-zinc-400" size={32} />
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Synchronizing Digital Twin...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workspaces.map((ws) => (
                            <div key={ws.id} className="group relative bg-white border border-zinc-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-zinc-300 transition-all duration-300">
                                <div className="p-6 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className="w-12 h-12 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white transition-all duration-300">
                                            <Layout size={24} />
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Status</span>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-xs font-bold text-emerald-600">Online</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xl font-bold text-zinc-900 mb-1">{ws.name}</h4>
                                        <p className="text-xs text-zinc-500">ID: {ws.id}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-t border-zinc-100">
                                        <div>
                                            <p className="text-[10px] font-bold text-zinc-400 uppercase">Modules</p>
                                            <p className="text-sm font-bold text-zinc-700">4 Active</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-zinc-400 uppercase">Health</p>
                                            <p className="text-sm font-bold text-emerald-600">98.5%</p>
                                        </div>
                                    </div>

                                    <Button
                                        className="w-full rounded-lg font-bold bg-zinc-50 text-zinc-900 border border-zinc-200 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all"
                                        onClick={() => handleEnterWorkspace(ws.id)}
                                    >
                                        Access Unit <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompanyDashboard;
