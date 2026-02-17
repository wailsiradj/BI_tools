import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { workspaceApi } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileText, Activity, Database, ArrowUpRight, ArrowDownRight, Zap, Target, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
    const currentWorkspaceId = useAuthStore((state) => state.currentWorkspaceId);
    const [workspace, setWorkspace] = useState<any>(null);

    useEffect(() => {
        const fetchWorkspaceInfo = async () => {
            if (!currentWorkspaceId) return;
            try {
                const response = await workspaceApi.list();
                const current = response.data.find((w: any) => w.id === currentWorkspaceId);
                setWorkspace(current);
            } catch (error) {
                console.error(error);
            }
        };
        fetchWorkspaceInfo();
    }, [currentWorkspaceId]);

    const stats = [
        { label: 'Data Processing', value: '1.2TB', subtitle: 'Processed this month', icon: Database, change: '+12%', trend: 'up', color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Active Pipelines', value: '8', subtitle: 'Running optimally', icon: Activity, change: 'Stable', trend: 'neutral', color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { label: 'System Health', value: '99.9%', subtitle: 'Uptime guarantee', icon: Gauge, change: '+0.1%', trend: 'up', color: 'text-indigo-600', bg: 'bg-indigo-100' },
        { label: 'Efficiency Score', value: '94', subtitle: 'Performance index', icon: Zap, change: '+5%', trend: 'up', color: 'text-amber-600', bg: 'bg-amber-100' },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-blue-200 text-blue-600 bg-blue-50">
                            Digital Unit Active
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-900 font-display flex items-center gap-3">
                        {workspace?.name || 'Workspace Dashboard'}
                    </h1>
                    <p className="text-slate-500 font-medium max-w-2xl">
                        Monitor real-time operational metrics and performance indicators for this digital unit.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="px-4 py-2 bg-white rounded-xl border border-slate-200 flex items-center gap-3 shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Live Stream</span>
                    </div>
                </div>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <Card key={i} className="border-slate-200/60 shadow-sm hover:shadow-lg transition-all hover:border-blue-200 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <stat.icon size={64} className={stat.color} />
                        </div>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                                {stat.label}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-baseline gap-2">
                                <span className={cn("text-3xl font-black tracking-tight", stat.color)}>{stat.value}</span>
                            </div>
                            <p className="text-xs text-slate-400 font-medium mt-1">{stat.subtitle}</p>

                            <div className="flex items-center gap-1.5 mt-4">
                                <span className={cn(
                                    "px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-1",
                                    stat.trend === 'up' ? "bg-green-100 text-green-700" : stat.trend === 'down' ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"
                                )}>
                                    {stat.trend === 'up' && <ArrowUpRight size={10} />}
                                    {stat.trend === 'down' && <ArrowDownRight size={10} />}
                                    {stat.change}
                                </span>
                                <span className="text-[10px] text-slate-400">vs prev. period</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Main Content Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 2. Activity Feed */}
                <Card className="lg:col-span-2 border-slate-200/60 shadow-lg bg-white overflow-hidden flex flex-col h-[500px]">
                    <CardHeader className="border-b border-slate-100 bg-slate-50/30">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="text-base font-bold text-slate-800">Operational Activity</CardTitle>
                                <CardDescription className="text-xs font-medium">Recent events and system logs</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="text-xs font-bold uppercase tracking-widest text-blue-600 hover:text-blue-700 hover:bg-blue-50">View All</Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 relative">
                        <ScrollArea className="h-full">
                            <div className="divide-y divide-slate-100">
                                {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                                    <div key={item} className="p-4 hover:bg-slate-50/50 transition-colors flex gap-4 group cursor-pointer">
                                        <div className="mt-1 relative">
                                            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 lg:group-hover:bg-blue-600 lg:group-hover:text-white transition-colors z-10 relative">
                                                <Activity size={14} />
                                            </div>
                                            {item !== 7 && <div className="absolute top-8 left-1/2 -ml-px w-px h-full bg-slate-200" />}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-bold text-slate-800 group-hover:text-blue-700 transition-colors">Data Pipeline Execution #{2024 + item}</p>
                                                <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">2m ago</span>
                                            </div>
                                            <p className="text-xs text-slate-500 font-medium">
                                                Successfully ingested <span className="text-slate-700 font-bold">12.4k records</span> from <span className="font-mono text-[10px] bg-slate-100 px-1 py-0.5 rounded text-slate-600">sales_Q{item}.csv</span>
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* 3. System Status / Quick Actions */}
                <div className="space-y-6">
                    <Card className="border-slate-200/60 shadow-lg bg-slate-900 text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/20 blur-[80px] rounded-full -mr-32 -mt-32 pointer-events-none" />
                        <CardHeader>
                            <CardTitle className="text-base font-bold flex items-center gap-2">
                                <Target className="text-blue-400" size={18} />
                                System Status
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 relative z-10">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-medium text-slate-400">
                                    <span>Storage Usage</span>
                                    <span className="text-white">65%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 w-[65%]" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-medium text-slate-400">
                                    <span>API Requests</span>
                                    <span className="text-white">82%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-emerald-500 to-green-500 w-[82%]" />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-white/10">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                    <span className="text-sm font-bold text-emerald-400">All Systems Operational</span>
                                </div>
                                <p className="text-xs text-slate-400">Last check: 14 seconds ago</p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-slate-200/60 shadow-sm bg-white overflow-hidden">
                        <CardHeader>
                            <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-500">Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Button variant="outline" className="w-full justify-start font-bold text-slate-700 h-10 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border-slate-200">
                                <FileText className="mr-2 h-4 w-4" /> Upload New Dataset
                            </Button>
                            <Button variant="outline" className="w-full justify-start font-bold text-slate-700 h-10 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border-slate-200">
                                <Activity className="mr-2 h-4 w-4" /> Create Pipeline
                            </Button>
                            <Button variant="outline" className="w-full justify-start font-bold text-slate-700 h-10 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border-slate-200">
                                <Target className="mr-2 h-4 w-4" /> Configure Alert
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
