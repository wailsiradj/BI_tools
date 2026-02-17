import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import { Progress } from '@/components/ui/progress';
import {
    Activity, Plus, Search, Play, Pause, CheckCircle2, XCircle,
    ArrowRight, GitBranch, Loader2, MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

type PipelineStatus = 'running' | 'completed' | 'failed' | 'draft' | 'paused';

interface Pipeline {
    id: string;
    name: string;
    description: string;
    status: PipelineStatus;
    nodes: number;
    sourceDataset: string;
    lastRun: string;
    duration: string;
    progress: number;
    outputRows: string;
}

const mockPipelines: Pipeline[] = [
    { id: '1', name: 'Sales Data Cleanup', description: 'Remove nulls, normalize dates, aggregate by region', status: 'completed', nodes: 6, sourceDataset: 'sales_Q4.csv', lastRun: '5 min ago', duration: '2m 14s', progress: 100, outputRows: '24.5k' },
    { id: '2', name: 'Customer Segmentation', description: 'Filter, group by tier, calculate LTV scores', status: 'running', nodes: 8, sourceDataset: 'customers_export.xlsx', lastRun: 'Running now', duration: '1m 32s', progress: 67, outputRows: '—' },
    { id: '3', name: 'Event Log Processing', description: 'Parse timestamps, deduplicate, pivot by category', status: 'failed', nodes: 4, sourceDataset: 'event_logs.json', lastRun: '1 hour ago', duration: '0m 45s', progress: 55, outputRows: '—' },
    { id: '4', name: 'Inventory Merge Pipeline', description: 'Join warehouse and supplier tables, type cast quantities', status: 'completed', nodes: 5, sourceDataset: 'PostgreSQL: inventory', lastRun: '30 min ago', duration: '3m 08s', progress: 100, outputRows: '18.2k' },
    { id: '5', name: 'HR Analytics Transform', description: 'Rename columns, split full names, filter active employees', status: 'draft', nodes: 3, sourceDataset: 'hr_records.csv', lastRun: 'Never', duration: '—', progress: 0, outputRows: '—' },
    { id: '6', name: 'Financial Reconciliation', description: 'Cross-reference transactions, validate amounts, flag anomalies', status: 'paused', nodes: 7, sourceDataset: 'MySQL: transactions', lastRun: '2 hours ago', duration: '5m 22s', progress: 40, outputRows: '—' },
];

const DataPipelines = () => {
    const [pipelines] = useState<Pipeline[]>(mockPipelines);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<PipelineStatus | 'all'>('all');

    const filtered = pipelines.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' || p.status === filter;
        return matchesSearch && matchesFilter;
    });

    const statusConfig: Record<PipelineStatus, { label: string; color: string; textColor: string; bgColor: string; icon: typeof CheckCircle2 }> = {
        running: { label: 'Running', color: 'bg-blue-500', textColor: 'text-blue-700', bgColor: 'bg-blue-50', icon: Loader2 },
        completed: { label: 'Completed', color: 'bg-emerald-500', textColor: 'text-emerald-700', bgColor: 'bg-emerald-50', icon: CheckCircle2 },
        failed: { label: 'Failed', color: 'bg-red-500', textColor: 'text-red-700', bgColor: 'bg-red-50', icon: XCircle },
        draft: { label: 'Draft', color: 'bg-zinc-400', textColor: 'text-zinc-600', bgColor: 'bg-zinc-100', icon: GitBranch },
        paused: { label: 'Paused', color: 'bg-amber-500', textColor: 'text-amber-700', bgColor: 'bg-amber-50', icon: Pause },
    };

    const statusCounts = {
        all: pipelines.length,
        running: pipelines.filter(p => p.status === 'running').length,
        completed: pipelines.filter(p => p.status === 'completed').length,
        failed: pipelines.filter(p => p.status === 'failed').length,
        draft: pipelines.filter(p => p.status === 'draft').length,
        paused: pipelines.filter(p => p.status === 'paused').length,
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                            Processing Engine
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                        Data Pipelines
                    </h1>
                    <p className="text-zinc-500 font-medium max-w-2xl">
                        Build, manage, and monitor data transformation pipelines with drag-and-drop nodes.
                    </p>
                </div>
                <Button className="rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm">
                    <Plus className="mr-2 h-4 w-4" /> Create Pipeline
                </Button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{pipelines.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total</p>
                            </div>
                            <Activity className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-blue-600">{statusCounts.running}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Running</p>
                            </div>
                            <Loader2 className="text-blue-200 animate-spin" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-emerald-600">{statusCounts.completed}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Completed</p>
                            </div>
                            <CheckCircle2 className="text-emerald-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-red-600">{statusCounts.failed}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Failed</p>
                            </div>
                            <XCircle className="text-red-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                        placeholder="Search pipelines..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-10 bg-white border-zinc-200 rounded-lg"
                    />
                </div>
                <div className="flex gap-1.5 flex-wrap">
                    {(['all', 'running', 'completed', 'failed', 'draft', 'paused'] as const).map(status => (
                        <Button
                            key={status}
                            variant={filter === status ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilter(status)}
                            className={cn(
                                "text-xs font-bold capitalize rounded-lg",
                                filter === status ? "bg-zinc-900 text-white" : "border-zinc-200 text-zinc-500 hover:text-zinc-900"
                            )}
                        >
                            {status} ({statusCounts[status]})
                        </Button>
                    ))}
                </div>
            </div>

            {/* Pipeline Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filtered.map(pipeline => {
                    const status = statusConfig[pipeline.status];
                    const StatusIcon = status.icon;
                    return (
                        <Card key={pipeline.id} className="border-zinc-200 hover:border-zinc-300 hover:shadow-lg transition-all duration-300 group bg-white overflow-hidden">
                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <CardTitle className="text-base font-bold text-zinc-900">{pipeline.name}</CardTitle>
                                            <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1", status.bgColor, status.textColor)}>
                                                <StatusIcon size={10} className={pipeline.status === 'running' ? 'animate-spin' : ''} />
                                                {status.label}
                                            </span>
                                        </div>
                                        <CardDescription className="text-xs text-zinc-500">{pipeline.description}</CardDescription>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                        <MoreHorizontal size={16} />
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Progress Bar */}
                                {pipeline.status !== 'draft' && (
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                                            <span>Progress</span>
                                            <span>{pipeline.progress}%</span>
                                        </div>
                                        <Progress value={pipeline.progress} className="h-1.5" />
                                    </div>
                                )}

                                {/* Info Grid */}
                                <div className="grid grid-cols-4 gap-3 py-3 border-t border-zinc-100">
                                    <div className="text-center">
                                        <p className="text-sm font-black text-zinc-900">{pipeline.nodes}</p>
                                        <p className="text-[9px] font-bold text-zinc-400 uppercase">Nodes</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-black text-zinc-900">{pipeline.duration}</p>
                                        <p className="text-[9px] font-bold text-zinc-400 uppercase">Duration</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm font-black text-zinc-900">{pipeline.outputRows}</p>
                                        <p className="text-[9px] font-bold text-zinc-400 uppercase">Rows</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[10px] font-bold text-zinc-500">{pipeline.lastRun}</p>
                                        <p className="text-[9px] font-bold text-zinc-400 uppercase">Last Run</p>
                                    </div>
                                </div>

                                {/* Source & Actions */}
                                <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-[10px] bg-zinc-100 px-2 py-0.5 rounded text-zinc-600 border border-zinc-200">
                                            {pipeline.sourceDataset}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {pipeline.status === 'draft' || pipeline.status === 'paused' ? (
                                            <Button size="sm" className="h-7 text-xs font-bold bg-zinc-900 text-white hover:bg-zinc-800 rounded-md">
                                                <Play size={12} className="mr-1" /> Run
                                            </Button>
                                        ) : (
                                            <Button variant="outline" size="sm" className="h-7 text-xs font-bold text-zinc-600 border-zinc-200 hover:bg-zinc-50 rounded-md">
                                                <ArrowRight size={12} className="mr-1" /> Open
                                            </Button>
                                        )}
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

export default DataPipelines;
