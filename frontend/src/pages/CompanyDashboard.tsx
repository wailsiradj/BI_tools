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
            {/* 1. Digital Twin Identity Header */}
            <div className="relative rounded-3xl overflow-hidden bg-sidebar text-white shadow-2xl">
                {/* Abstract Data Background */}
                <div className="absolute inset-0 z-0 opacity-20">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/30 blur-[120px] rounded-full -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/20 blur-[100px] rounded-full -ml-20 -mb-20" />
                    <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="white" strokeWidth="0.5" fill="none" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                    </svg>
                </div>

                <div className="relative z-10 p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                    <div className="flex items-center gap-8">
                        <div className="w-24 h-24 rounded-2xl bg-white/10 backdrop-blur-md shadow-2xl ring-1 ring-white/20 flex items-center justify-center overflow-hidden">
                            {user?.company?.logo_url ? (
                                <img src={user.company.logo_url} alt="Logo" className="w-full h-full object-cover" />
                            ) : (
                                <Building2 className="text-white w-10 h-10" />
                            )}
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <h1 className="text-4xl font-black tracking-tight font-display">{user?.company?.name || 'Enterprise'}</h1>
                                {user?.company?.website && (
                                    <a href={`https://${user.company.website}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white/50 hover:text-white">
                                        <ExternalLink size={14} />
                                    </a>
                                )}
                            </div>
                            <div className="flex items-center gap-6 text-sm font-medium text-white/60">
                                <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                                    <Globe size={14} className="text-blue-400" />
                                    {user?.company?.industry || 'Technology'}
                                </span>
                                <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                                    <Activity size={14} className="text-emerald-400" />
                                    Operational
                                </span>
                            </div>
                        </div>
                    </div>

                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="lg" className="rounded-xl font-bold shadow-lg shadow-blue-500/20 bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/20">
                                <Plus className="mr-2 h-5 w-5" /> Initialize Digital Unit
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px] rounded-2xl border-white/10 bg-sidebar text-white">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-bold">New Workspace</DialogTitle>
                                <DialogDescription className="text-white/60">
                                    Create a new digital unit for your organization.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6">
                                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest text-white/40 mb-2 block">Workspace Identity</Label>
                                <Input
                                    id="name"
                                    placeholder="e.g. Finance Division"
                                    className="bg-white/5 border-white/10 text-white rounded-xl h-12"
                                    value={newWorkspaceName}
                                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                                />
                            </div>
                            <DialogFooter>
                                <Button className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold" onClick={handleCreateWorkspace} disabled={isCreating}>
                                    {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Create Unit'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* 2. Relationship Diagram / Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-border/60 shadow-lg bg-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Network size={80} />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500" /> Digital Units
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-slate-900">{workspaces.length}</div>
                        <p className="text-xs text-muted-foreground mt-1">Active Workspaces</p>
                    </CardContent>
                </Card>

                <Card className="border-border/60 shadow-lg bg-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Users size={80} />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" /> Network Size
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-slate-900">1</div>
                        <p className="text-xs text-muted-foreground mt-1">Global Administrators</p>
                    </CardContent>
                </Card>

                <Card className="border-border/60 shadow-lg bg-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500">
                        <Database size={80} />
                    </div>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Data Points
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-slate-900">12k</div>
                        <p className="text-xs text-muted-foreground mt-1">Connected Entities</p>
                    </CardContent>
                </Card>
            </div>

            {/* 3. Workspace Ecosystem */}
            <div>
                <div className="flex items-center gap-3 mb-6">
                    <Cpu size={20} className="text-slate-400" />
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">Ecosystem Map</h3>
                    <div className="h-px bg-slate-200 flex-1 ml-4" />
                </div>

                {loading ? (
                    <div className="h-64 flex flex-col items-center justify-center gap-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <Loader2 className="animate-spin text-blue-600" size={32} />
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Synchronizing Digital Twin...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {workspaces.map((ws) => (
                            <div key={ws.id} className="group relative bg-white border border-slate-200 rounded-2xl overflow-hidden hover:shadow-2xl hover:border-blue-200 transition-all duration-300">
                                <div className="p-6 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                            <Layout size={24} />
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</span>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-xs font-bold text-emerald-600">Online</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">{ws.name}</h4>
                                        <p className="text-xs text-slate-500">ID: {ws.id}</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-4 border-t border-slate-100">
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Modules</p>
                                            <p className="text-sm font-bold text-slate-700">4 Active</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">Health</p>
                                            <p className="text-sm font-bold text-emerald-600">98.5%</p>
                                        </div>
                                    </div>

                                    <Button
                                        className="w-full rounded-xl font-bold bg-slate-50 text-slate-900 border border-slate-200 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all"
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
