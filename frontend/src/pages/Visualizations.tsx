import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import {
    Plus, Search, BarChart3, PieChart, TrendingUp, Activity,
    Maximize2, MoreHorizontal, Download, Copy, Trash2,
    Grid3X3, Clock, Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ChartType = 'bar' | 'line' | 'pie' | 'area' | 'scatter' | 'gauge' | 'heatmap' | 'radar';

interface Visualization {
    id: string;
    name: string;
    chartType: ChartType;
    dataset: string;
    description: string;
    lastModified: string;
    createdBy: string;
}

const chartTypeConfig: Record<ChartType, { label: string; icon: typeof BarChart3; color: string; bgColor: string }> = {
    bar: { label: 'Bar Chart', icon: BarChart3, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    line: { label: 'Line Chart', icon: TrendingUp, color: 'text-emerald-600', bgColor: 'bg-emerald-50' },
    pie: { label: 'Pie Chart', icon: PieChart, color: 'text-purple-600', bgColor: 'bg-purple-50' },
    area: { label: 'Area Chart', icon: TrendingUp, color: 'text-cyan-600', bgColor: 'bg-cyan-50' },
    scatter: { label: 'Scatter Plot', icon: Grid3X3, color: 'text-orange-600', bgColor: 'bg-orange-50' },
    gauge: { label: 'Gauge', icon: Activity, color: 'text-red-600', bgColor: 'bg-red-50' },
    heatmap: { label: 'Heatmap', icon: Grid3X3, color: 'text-amber-600', bgColor: 'bg-amber-50' },
    radar: { label: 'Radar Chart', icon: Activity, color: 'text-indigo-600', bgColor: 'bg-indigo-50' },
};

const mockVisualizations: Visualization[] = [
    { id: '1', name: 'Revenue by Region', chartType: 'bar', dataset: 'sales_q4_2024', description: 'Quarterly revenue breakdown across EMEA, APAC, and Americas regions', lastModified: '10 min ago', createdBy: 'Admin' },
    { id: '2', name: 'Monthly Growth Trend', chartType: 'line', dataset: 'sales_q4_2024', description: 'Month-over-month growth percentage for key revenue metrics', lastModified: '1 hour ago', createdBy: 'Admin' },
    { id: '3', name: 'Customer Tier Distribution', chartType: 'pie', dataset: 'customer_segments', description: 'Breakdown of customers by tier: Enterprise, Pro, Starter, Free', lastModified: '2 hours ago', createdBy: 'Admin' },
    { id: '4', name: 'Traffic Volume Over Time', chartType: 'area', dataset: 'event_logs_parsed', description: 'Stacked area chart showing event volume by category over 30 days', lastModified: '3 hours ago', createdBy: 'Admin' },
    { id: '5', name: 'LTV vs Acquisition Cost', chartType: 'scatter', dataset: 'customer_segments', description: 'Scatter plot correlating customer lifetime value with acquisition cost', lastModified: '1 day ago', createdBy: 'Admin' },
    { id: '6', name: 'System Health Score', chartType: 'gauge', dataset: 'event_logs_parsed', description: 'Real-time gauge showing overall system health percentage', lastModified: '5 min ago', createdBy: 'Admin' },
    { id: '7', name: 'Weekly Activity Heatmap', chartType: 'heatmap', dataset: 'user_activity', description: 'User activity intensity across days and hours of the week', lastModified: '6 hours ago', createdBy: 'Admin' },
    { id: '8', name: 'Product Score Radar', chartType: 'radar', dataset: 'product_catalog', description: 'Multi-axis comparison of product scores across quality dimensions', lastModified: '2 days ago', createdBy: 'Admin' },
    { id: '9', name: 'Inventory Turnover', chartType: 'bar', dataset: 'inventory_merged', description: 'Horizontal bar chart showing inventory turnover rate by category', lastModified: '4 hours ago', createdBy: 'Admin' },
    { id: '10', name: 'Transaction Amount Distribution', chartType: 'line', dataset: 'transactions_2024', description: 'Frequency distribution of transaction amounts with percentile markers', lastModified: '30 min ago', createdBy: 'Admin' },
];

const Visualizations = () => {
    const [visualizations] = useState<Visualization[]>(mockVisualizations);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<ChartType | 'all'>('all');
    const [dialogOpen, setDialogOpen] = useState(false);

    const filtered = visualizations.filter(v => {
        const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) || v.dataset.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filterType === 'all' || v.chartType === filterType;
        return matchesSearch && matchesFilter;
    });

    const chartTypeCounts = Object.entries(
        visualizations.reduce<Record<string, number>>((acc, v) => {
            acc[v.chartType] = (acc[v.chartType] || 0) + 1;
            return acc;
        }, {})
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                            Chart Studio
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                        Visualizations
                    </h1>
                    <p className="text-zinc-500 font-medium max-w-2xl">
                        Create and manage individual chart visualizations from your datasets.
                    </p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm">
                            <Plus className="mr-2 h-4 w-4" /> New Visualization
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[550px] rounded-xl border-zinc-200 bg-white text-zinc-900">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Create Visualization</DialogTitle>
                            <DialogDescription className="text-zinc-500">
                                Choose a chart type and connect it to a dataset.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                            <div>
                                <Label className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3 block">Chart Type</Label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.entries(chartTypeConfig).map(([type, config]) => {
                                        const Icon = config.icon;
                                        return (
                                            <button
                                                key={type}
                                                className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 transition-all text-center"
                                            >
                                                <div className={cn("w-8 h-8 rounded-md flex items-center justify-center", config.bgColor)}>
                                                    <Icon size={16} className={config.color} />
                                                </div>
                                                <span className="text-[10px] font-bold text-zinc-600">{config.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div>
                                <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Visualization Name</Label>
                                <Input placeholder="e.g. Revenue by Quarter" className="h-9 bg-white border-zinc-200 rounded-lg" />
                            </div>
                            <div>
                                <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Dataset</Label>
                                <Input placeholder="Select dataset..." className="h-9 bg-white border-zinc-200 rounded-lg" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold w-full">
                                Create Visualization
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{visualizations.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total Charts</p>
                            </div>
                            <BarChart3 className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{chartTypeCounts.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Chart Types</p>
                            </div>
                            <Layers className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{new Set(visualizations.map(v => v.dataset)).size}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Datasets Used</p>
                            </div>
                            <Grid3X3 className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-emerald-600">Live</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Status</p>
                            </div>
                            <Activity className="text-emerald-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                        placeholder="Search visualizations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-10 bg-white border-zinc-200 rounded-lg"
                    />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                    <Button
                        variant={filterType === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilterType('all')}
                        className={cn(
                            "text-xs font-bold rounded-lg",
                            filterType === 'all' ? "bg-zinc-900 text-white" : "border-zinc-200 text-zinc-500 hover:text-zinc-900"
                        )}
                    >
                        All
                    </Button>
                    {Object.entries(chartTypeConfig).map(([type, config]) => {
                        const Icon = config.icon;
                        return (
                            <Button
                                key={type}
                                variant={filterType === type ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setFilterType(type as ChartType)}
                                className={cn(
                                    "text-xs font-bold rounded-lg",
                                    filterType === type ? "bg-zinc-900 text-white" : "border-zinc-200 text-zinc-500 hover:text-zinc-900"
                                )}
                            >
                                <Icon size={12} className="mr-1" /> {config.label}
                            </Button>
                        );
                    })}
                </div>
            </div>

            {/* Visualization Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(viz => {
                    const config = chartTypeConfig[viz.chartType];
                    const Icon = config.icon;
                    return (
                        <Card key={viz.id} className="border-zinc-200 hover:border-zinc-300 hover:shadow-lg transition-all duration-300 group bg-white overflow-hidden cursor-pointer">
                            {/* Chart Preview Placeholder */}
                            <div className="h-40 bg-gradient-to-br from-zinc-50 to-zinc-100 border-b border-zinc-200 flex items-center justify-center relative overflow-hidden">
                                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:12px_12px]" />

                                {/* Simulated chart preview */}
                                <div className="relative z-10 flex flex-col items-center gap-2">
                                    <div className={cn("w-16 h-16 rounded-xl flex items-center justify-center shadow-sm border", config.bgColor, `border-${config.color.split('-')[1]}-200`)}>
                                        <Icon size={32} className={config.color} />
                                    </div>
                                </div>

                                {/* Expand button */}
                                <button className="absolute top-3 right-3 w-7 h-7 rounded-md bg-white/80 border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-900 opacity-0 group-hover:opacity-100 transition-all shadow-sm">
                                    <Maximize2 size={12} />
                                </button>
                            </div>

                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-0.5 flex-1">
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-sm font-bold text-zinc-900">{viz.name}</CardTitle>
                                        </div>
                                        <CardDescription className="text-xs text-zinc-500 line-clamp-2">{viz.description}</CardDescription>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900 shrink-0">
                                        <MoreHorizontal size={16} />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {/* Meta */}
                                <div className="flex items-center gap-3">
                                    <Badge variant="outline" className={cn("text-[10px] font-bold uppercase tracking-widest", config.bgColor, config.color, `border-${config.color.split('-')[1]}-200`)}>
                                        {config.label}
                                    </Badge>
                                    <span className="font-mono text-[10px] bg-zinc-100 px-2 py-0.5 rounded text-zinc-600 border border-zinc-200">
                                        {viz.dataset}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                                    <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                                        <Clock size={10} />
                                        {viz.lastModified}
                                    </div>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                            <Download size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                            <Copy size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-red-600">
                                            <Trash2 size={14} />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default Visualizations;
