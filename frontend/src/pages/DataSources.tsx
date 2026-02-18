import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import {
    Plus, Search, CheckCircle2, XCircle,
    RefreshCw, Shield, Clock,
    Trash2, Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ConnectionStatus = 'connected' | 'error' | 'testing';

interface DataSource {
    id: string;
    name: string;
    type: string;
    host: string;
    port: number;
    database: string;
    status: ConnectionStatus;
    tables: number;
    lastSync: string;
    icon: string;
}

const mockSources: DataSource[] = [
    { id: '1', name: 'Production PostgreSQL', type: 'PostgreSQL', host: 'db.internal.corp', port: 5432, database: 'analytics_prod', status: 'connected', tables: 24, lastSync: '2 min ago', icon: '🐘' },
    { id: '2', name: 'Sales MySQL', type: 'MySQL', host: 'mysql.sales.corp', port: 3306, database: 'sales_2024', status: 'connected', tables: 18, lastSync: '15 min ago', icon: '🐬' },
    { id: '3', name: 'MongoDB Cluster', type: 'MongoDB', host: 'mongo.cluster.corp', port: 27017, database: 'user_events', status: 'error', tables: 8, lastSync: '1 hour ago', icon: '🍃' },
    { id: '4', name: 'SQL Server Warehouse', type: 'SQL Server', host: 'sqlserver.dw.corp', port: 1433, database: 'data_warehouse', status: 'connected', tables: 42, lastSync: '5 min ago', icon: '🔷' },
    { id: '5', name: 'Cassandra Events', type: 'Cassandra', host: 'cassandra.events.corp', port: 9042, database: 'event_store', status: 'connected', tables: 6, lastSync: '30 min ago', icon: '👁️' },
];

const dbTypes = [
    { name: 'PostgreSQL', icon: '🐘', defaultPort: 5432 },
    { name: 'MySQL', icon: '🐬', defaultPort: 3306 },
    { name: 'SQL Server', icon: '🔷', defaultPort: 1433 },
    { name: 'MongoDB', icon: '🍃', defaultPort: 27017 },
    { name: 'Cassandra', icon: '👁️', defaultPort: 9042 },
];

const DataSources = () => {
    const [sources] = useState<DataSource[]>(mockSources);
    const [search, setSearch] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedDbType, setSelectedDbType] = useState<string | null>(null);

    const filtered = sources.filter(s =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.type.toLowerCase().includes(search.toLowerCase())
    );

    const connectedCount = sources.filter(s => s.status === 'connected').length;
    const errorCount = sources.filter(s => s.status === 'error').length;

    const statusConfig = {
        connected: { label: 'Connected', color: 'bg-emerald-500', textColor: 'text-emerald-700', bgColor: 'bg-emerald-50', icon: CheckCircle2 },
        error: { label: 'Error', color: 'bg-red-500', textColor: 'text-red-700', bgColor: 'bg-red-50', icon: XCircle },
        testing: { label: 'Testing...', color: 'bg-amber-500', textColor: 'text-amber-700', bgColor: 'bg-amber-50', icon: RefreshCw },
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                            Data Layer
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                        Data Sources
                    </h1>
                    <p className="text-zinc-500 font-medium max-w-2xl">
                        Manage database connections and external data feeds for this workspace.
                    </p>
                </div>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm">
                            <Plus className="mr-2 h-4 w-4" /> Add Connection
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px] rounded-xl border-zinc-200 bg-white text-zinc-900">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">New Data Connection</DialogTitle>
                            <DialogDescription className="text-zinc-500">
                                Connect to an external database to import and sync data.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={(e) => { e.preventDefault(); /* handle connect */ }}>
                            <div className="py-4 space-y-4">
                                <div>
                                    <Label className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3 block">Database Type</Label>
                                    <div className="grid grid-cols-5 gap-2">
                                        {dbTypes.map(db => (
                                            <button
                                                key={db.name}
                                                type="button"
                                                onClick={() => setSelectedDbType(db.name)}
                                                className={cn(
                                                    "flex flex-col items-center gap-1.5 p-3 rounded-lg border transition-all text-center",
                                                    selectedDbType === db.name
                                                        ? "border-zinc-900 bg-zinc-50 shadow-sm"
                                                        : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                                                )}
                                            >
                                                <span className="text-xl">{db.icon}</span>
                                                <span className="text-[10px] font-bold text-zinc-600">{db.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Connection Name</Label>
                                        <Input placeholder="e.g. Production Database" className="h-9 bg-white border-zinc-200 rounded-lg" />
                                    </div>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="col-span-2">
                                            <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Host</Label>
                                            <Input placeholder="hostname or IP" className="h-9 bg-white border-zinc-200 rounded-lg" />
                                        </div>
                                        <div>
                                            <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Port</Label>
                                            <Input placeholder={selectedDbType ? String(dbTypes.find(d => d.name === selectedDbType)?.defaultPort) : '5432'} className="h-9 bg-white border-zinc-200 rounded-lg" />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Database Name</Label>
                                        <Input placeholder="database name" className="h-9 bg-white border-zinc-200 rounded-lg" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Username</Label>
                                            <Input placeholder="username" autoComplete="username" className="h-9 bg-white border-zinc-200 rounded-lg" />
                                        </div>
                                        <div>
                                            <Label className="text-xs font-bold text-zinc-500 mb-1.5 block">Password</Label>
                                            <Input type="password" placeholder="••••••••" autoComplete="current-password" className="h-9 bg-white border-zinc-200 rounded-lg" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter className="gap-2">
                                <Button type="button" variant="outline" className="border-zinc-200 text-zinc-600 hover:bg-zinc-50">
                                    <Shield className="mr-2 h-4 w-4" /> Test Connection
                                </Button>
                                <Button type="submit" className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold">
                                    Connect & Import
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-zinc-200 bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-zinc-900" /> Total Connections
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-zinc-900">{sources.length}</div>
                        <p className="text-xs text-zinc-500 mt-1">Configured data sources</p>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Active
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-emerald-600">{connectedCount}</div>
                        <p className="text-xs text-zinc-500 mt-1">Successfully connected</p>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-red-500" /> Errors
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-black text-red-600">{errorCount}</div>
                        <p className="text-xs text-zinc-500 mt-1">Require attention</p>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <Input
                    placeholder="Search connections..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-10 bg-white border-zinc-200 rounded-lg"
                />
            </div>

            {/* Connection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map(source => {
                    const status = statusConfig[source.status];
                    const StatusIcon = status.icon;
                    return (
                        <Card key={source.id} className="border-zinc-200 hover:border-zinc-300 hover:shadow-lg transition-all duration-300 group bg-white overflow-hidden">
                            <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                                            {source.icon}
                                        </div>
                                        <div>
                                            <CardTitle className="text-sm font-bold text-zinc-900">{source.name}</CardTitle>
                                            <CardDescription className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{source.type}</CardDescription>
                                        </div>
                                    </div>
                                    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1", status.bgColor, status.textColor)}>
                                        <StatusIcon size={10} />
                                        {status.label}
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400 font-medium">Host</span>
                                        <span className="text-zinc-700 font-mono text-[11px]">{source.host}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400 font-medium">Port</span>
                                        <span className="text-zinc-700 font-mono text-[11px]">{source.port}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-zinc-400 font-medium">Database</span>
                                        <span className="text-zinc-700 font-mono text-[11px]">{source.database}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                                    <div className="flex items-center gap-3">
                                        <div className="text-center">
                                            <p className="text-xs font-black text-zinc-900">{source.tables}</p>
                                            <p className="text-[9px] font-bold text-zinc-400 uppercase">Tables</p>
                                        </div>
                                        <div className="w-px h-6 bg-zinc-100" />
                                        <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                                            <Clock size={10} />
                                            {source.lastSync}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                            <RefreshCw size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-red-600">
                                            <Trash2 size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900">
                                            <Settings size={14} />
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

export default DataSources;
