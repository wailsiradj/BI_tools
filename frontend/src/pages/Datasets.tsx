import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import {
    Table, TableBody, TableCell, TableHead,
    TableHeader, TableRow
} from '@/components/ui/table';
import {
    Database, Search, FileText, Eye, Download, Trash2,
    Rows3, Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SourceType = 'file' | 'database';

interface Dataset {
    id: string;
    name: string;
    sourceType: SourceType;
    sourceName: string;
    rows: string;
    columns: number;
    size: string;
    lastUpdated: string;
    format: string;
}

const mockDatasets: Dataset[] = [
    { id: '1', name: 'sales_q4_2024', sourceType: 'file', sourceName: 'sales_Q4.csv', rows: '24,512', columns: 18, size: '3.2 MB', lastUpdated: '5 min ago', format: 'CSV' },
    { id: '2', name: 'customer_segments', sourceType: 'file', sourceName: 'customers_export.xlsx', rows: '8,340', columns: 12, size: '1.8 MB', lastUpdated: '1 hour ago', format: 'Excel' },
    { id: '3', name: 'inventory_merged', sourceType: 'database', sourceName: 'PostgreSQL: inventory', rows: '18,204', columns: 24, size: '5.1 MB', lastUpdated: '30 min ago', format: 'Table' },
    { id: '4', name: 'event_logs_parsed', sourceType: 'file', sourceName: 'event_logs.json', rows: '142,891', columns: 8, size: '22 MB', lastUpdated: '2 hours ago', format: 'JSON' },
    { id: '5', name: 'hr_active_employees', sourceType: 'database', sourceName: 'MySQL: hr_records', rows: '3,421', columns: 15, size: '800 KB', lastUpdated: '1 day ago', format: 'Table' },
    { id: '6', name: 'transactions_2024', sourceType: 'database', sourceName: 'SQL Server: finance', rows: '89,234', columns: 22, size: '15.4 MB', lastUpdated: '15 min ago', format: 'Table' },
    { id: '7', name: 'product_catalog', sourceType: 'file', sourceName: 'products.parquet', rows: '5,672', columns: 30, size: '2.4 MB', lastUpdated: '3 days ago', format: 'Parquet' },
    { id: '8', name: 'user_activity', sourceType: 'database', sourceName: 'MongoDB: user_events', rows: '312,450', columns: 6, size: '45 MB', lastUpdated: '10 min ago', format: 'Collection' },
];

const Datasets = () => {
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<SourceType | 'all'>('all');
    const [datasets] = useState<Dataset[]>(mockDatasets);

    const filtered = datasets.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.sourceName.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filterType === 'all' || d.sourceType === filterType;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest border-zinc-200 text-zinc-600 bg-zinc-50">
                            Data Catalog
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">
                        Datasets
                    </h1>
                    <p className="text-zinc-500 font-medium max-w-2xl">
                        Browse, explore, and manage all datasets from uploaded files and connected databases.
                    </p>
                </div>
                <Button className="rounded-lg font-bold bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm">
                    <Upload className="mr-2 h-4 w-4" /> Import Dataset
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">{datasets.length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total</p>
                            </div>
                            <Database className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-blue-600">{datasets.filter(d => d.sourceType === 'file').length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">From Files</p>
                            </div>
                            <FileText className="text-blue-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-purple-600">{datasets.filter(d => d.sourceType === 'database').length}</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">From DB</p>
                            </div>
                            <Database className="text-purple-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-zinc-200 bg-white">
                    <CardContent className="pt-4 pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-black text-zinc-900">604k</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Total Rows</p>
                            </div>
                            <Rows3 className="text-zinc-200" size={28} />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                    <Input
                        placeholder="Search datasets..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-10 bg-white border-zinc-200 rounded-lg"
                    />
                </div>
                <div className="flex gap-1.5">
                    {([['all', 'All'], ['file', 'Files'], ['database', 'Databases']] as const).map(([value, label]) => (
                        <Button
                            key={value}
                            variant={filterType === value ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setFilterType(value as SourceType | 'all')}
                            className={cn(
                                "text-xs font-bold rounded-lg",
                                filterType === value ? "bg-zinc-900 text-white" : "border-zinc-200 text-zinc-500 hover:text-zinc-900"
                            )}
                        >
                            {label}
                        </Button>
                    ))}
                </div>
            </div>

            {/* Dataset Table */}
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-zinc-50/80">
                        <TableHead>Name</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Format</TableHead>
                        <TableHead className="text-right">Rows</TableHead>
                        <TableHead className="text-right">Columns</TableHead>
                        <TableHead className="text-right">Size</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filtered.map(dataset => (
                        <TableRow key={dataset.id} className="group cursor-pointer">
                            <TableCell className="font-semibold text-zinc-900">
                                <div className="flex items-center gap-2.5">
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${dataset.sourceType === 'file' ? 'bg-blue-50' : 'bg-purple-50'}`}>
                                        {dataset.sourceType === 'file' ? (
                                            <FileText size={14} className="text-blue-500" />
                                        ) : (
                                            <Database size={14} className="text-purple-500" />
                                        )}
                                    </div>
                                    <span className="font-mono text-[13px]">{dataset.name}</span>
                                </div>
                            </TableCell>
                            <TableCell>
                                <span className="font-mono text-[11px] bg-zinc-100 px-2.5 py-1 rounded-md text-zinc-600 border border-zinc-200/80">
                                    {dataset.sourceName}
                                </span>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" className="text-[10px] font-semibold rounded-md">{dataset.format}</Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold tabular-nums text-zinc-900">{dataset.rows}</TableCell>
                            <TableCell className="text-right font-semibold tabular-nums text-zinc-900">{dataset.columns}</TableCell>
                            <TableCell className="text-right text-xs text-zinc-500 tabular-nums">{dataset.size}</TableCell>
                            <TableCell className="text-xs text-zinc-400">{dataset.lastUpdated}</TableCell>
                            <TableCell>
                                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900 rounded-lg">
                                        <Eye size={14} />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-zinc-900 rounded-lg">
                                        <Download size={14} />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-zinc-400 hover:text-red-600 rounded-lg">
                                        <Trash2 size={14} />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

            {/* Results count */}
            <div className="flex items-center justify-between text-xs text-zinc-400">
                <p>Showing <span className="font-semibold text-zinc-600">{filtered.length}</span> of <span className="font-semibold text-zinc-600">{datasets.length}</span> datasets</p>
            </div>
        </div>
    );
};

export default Datasets;
