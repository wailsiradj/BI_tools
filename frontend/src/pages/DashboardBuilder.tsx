import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Plus, Search, Layout, MoreHorizontal, Clock, Eye,
    Copy, BarChart3, PieChart, TrendingUp,
    Share2, Download, Edit3, Grid3X3
} from 'lucide-react';
import { cn } from '@/lib/utils';

type DashboardStatus = 'published' | 'draft';

interface DashboardItem {
    id: string;
    name: string;
    description: string;
    status: DashboardStatus;
    widgets: number;
    datasets: string[];
    lastEdited: string;
    createdBy: string;
    chartTypes: string[];
}

const mockDashboards: DashboardItem[] = [
    {
        id: '1', name: 'Sales Performance Overview', description: 'Revenue trends, conversion rates, and regional breakdown',
        status: 'published', widgets: 8, datasets: ['sales_q4_2024', 'customer_segments'],
        lastEdited: '2 hours ago', createdBy: 'Admin',
        chartTypes: ['bar', 'line', 'pie']
    },
    {
        id: '2', name: 'Customer Analytics', description: 'User segmentation, retention curves, and LTV analysis',
        status: 'published', widgets: 6, datasets: ['customer_segments', 'user_activity'],
        lastEdited: '1 day ago', createdBy: 'Admin',
        chartTypes: ['line', 'pie', 'scatter']
    },
    {
        id: '3', name: 'Inventory Health Monitor', description: 'Stock levels, reorder points, and supplier performance',
        status: 'draft', widgets: 5, datasets: ['inventory_merged'],
        lastEdited: '3 days ago', createdBy: 'Admin',
        chartTypes: ['bar', 'gauge']
    },
    {
        id: '4', name: 'Financial Reconciliation', description: 'Transaction matching, anomaly detection, and audit trail',
        status: 'published', widgets: 10, datasets: ['transactions_2024'],
        lastEdited: '30 min ago', createdBy: 'Admin',
        chartTypes: ['line', 'bar', 'area']
    },
    {
        id: '5', name: 'HR Workforce Dashboard', description: 'Headcount, department distribution, and hiring pipeline',
        status: 'draft', widgets: 4, datasets: ['hr_active_employees'],
        lastEdited: '1 week ago', createdBy: 'Admin',
        chartTypes: ['pie', 'bar']
    },
    {
        id: '6', name: 'Event Analytics Hub', description: 'Event frequency, category trends, and anomaly timeline',
        status: 'published', widgets: 7, datasets: ['event_logs_parsed'],
        lastEdited: '5 hours ago', createdBy: 'Admin',
        chartTypes: ['area', 'line', 'heatmap']
    },
];

const chartIconMap: Record<string, typeof BarChart3> = {
    bar: BarChart3,
    line: TrendingUp,
    pie: PieChart,
    area: TrendingUp,
    scatter: Grid3X3,
    gauge: PieChart,
    heatmap: Grid3X3,
};

const DashboardBuilder = () => {
    const [dashboards] = useState<DashboardItem[]>(mockDashboards);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<DashboardStatus | 'all'>('all');

    const filtered = dashboards.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' || d.status === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                            Visual Analytics
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                        Dashboards
                    </h1>
                    <p className="text-zinc-500 font-medium max-w-2xl">
                        Build interactive dashboards with charts, widgets, and real-time data visualizations.
                    </p>
                </div>
                <Button className="rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm">
                    <Plus className="mr-2 h-4 w-4" /> Create Dashboard
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{dashboards.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total</p>
                            </div>
                            <Layout className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-emerald-600">{dashboards.filter(d => d.status === 'published').length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Published</p>
                            </div>
                            <Eye className="text-emerald-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-amber-600">{dashboards.filter(d => d.status === 'draft').length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Drafts</p>
                            </div>
                            <Edit3 className="text-amber-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                        placeholder="Search dashboards..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-10 bg-white border-zinc-200 rounded-lg"
                    />
                </div>
                <div className="flex gap-1.5">
                    {(['all', 'published', 'draft'] as const).map(status => (
                        <Button
                            key={status}
                            variant={filter === status ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilter(status as DashboardStatus | 'all')}
                            className={cn(
                                "text-xs font-bold capitalize rounded-lg",
                                filter === status ? "bg-zinc-900 text-white" : "border-zinc-200 text-zinc-500 hover:text-zinc-900"
                            )}
                        >
                            {status}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(dashboard => (
                    <Card key={dashboard.id} className="border-zinc-200 hover:border-zinc-300 hover:shadow-lg transition-all duration-300 group bg-white overflow-hidden cursor-pointer">
                        {/* Chart Preview Area */}
                        <div className="h-36 bg-gradient-to-br from-zinc-50 to-zinc-100 border-b border-zinc-200 flex items-center justify-center gap-4 relative overflow-hidden">
                            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:16px_16px]" />
                            {dashboard.chartTypes.slice(0, 3).map((type, i) => {
                                const Icon = chartIconMap[type] || BarChart3;
                                return (
                                    <div
                                        key={i}
                                        className="w-14 h-14 rounded-lg bg-white border border-zinc-200 shadow-sm flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform"
                                        style={{ transitionDelay: `${i * 50}ms` }}
                                    >
                                        <Icon size={22} className="text-zinc-400" />
                                    </div>
                                );
                            })}
                            {/* Status badge */}
                            <div className="absolute top-3 right-3 z-10">
                                <Badge
                                    variant="outline"
                                    className={cn(
                                        "text-[10px] font-bold uppercase tracking-widest",
                                        dashboard.status === 'published'
                                            ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                                            : "border-amber-200 text-amber-700 bg-amber-50"
                                    )}
                                >
                                    {dashboard.status}
                                </Badge>
                            </div>
                        </div>

                        <CardHeader className="pb-2">
                            <div className="flex items-start justify-between">
                                <div className="space-y-0.5 flex-1">
                                    <CardTitle className="text-sm font-bold text-zinc-900 group-hover:text-zinc-700 transition-colors">{dashboard.name}</CardTitle>
                                    <CardDescription className="text-xs text-zinc-500 line-clamp-2">{dashboard.description}</CardDescription>
                                </div>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900 shrink-0">
                                    <MoreHorizontal size={16} />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {/* Meta row */}
                            <div className="flex items-center gap-4 text-[10px] text-zinc-400">
                                <span className="flex items-center gap-1">
                                    <Grid3X3 size={10} /> {dashboard.widgets} widgets
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock size={10} /> {dashboard.lastEdited}
                                </span>
                            </div>

                            {/* Datasets */}
                            <div className="flex flex-wrap gap-1.5">
                                {dashboard.datasets.map(ds => (
                                    <span key={ds} className="font-mono text-[10px] bg-zinc-100 px-2 py-0.5 rounded text-zinc-600 border border-zinc-200">
                                        {ds}
                                    </span>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                                <div className="flex gap-1">
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                        <Share2 size={14} />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                        <Download size={14} />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                        <Copy size={14} />
                                    </Button>
                                </div>
                                <Button size="sm" className="h-7 text-xs font-bold bg-zinc-900 text-white hover:bg-zinc-800 rounded-md">
                                    <Eye size={12} className="mr-1" /> Open
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default DashboardBuilder;
