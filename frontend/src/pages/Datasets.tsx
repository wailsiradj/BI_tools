import React, { useEffect, useState, useMemo } from 'react';
import { dataApi, fileApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import {
    Database, Plus, FileText, Search,
    Trash2, Play, Table as TableIcon, Loader2, ArrowRight,
    Folder, ChevronRight, FileCode, Eye, Pencil, X,
    RefreshCw, Settings, LayoutGrid, List, Filter, ArrowUpDown, Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
    Dialog, DialogContent, DialogDescription,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const Datasets = () => {
    const [datasets, setDatasets] = useState<any[]>([]);
    const [files, setFiles] = useState<any[]>([]);
    const workspaceId = useAuthStore(state => state.currentWorkspaceId);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [isImportOpen, setIsImportOpen] = useState(false);
    const [importLoading, setImportLoading] = useState(false);
    const [newDataset, setNewDataset] = useState({ name: '', description: '', source_id: '' });

    // Multi-step Import State
    const [importStep, setImportStep] = useState<'file' | 'metadata'>('file');
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
    const [breadcrumbs, setBreadcrumbs] = useState<{ id: string | null, name: string }[]>([{ id: null, name: 'Root' }]);
    const [selectedFile, setSelectedFile] = useState<any | null>(null);

    // Preview State
    const [previewDataset, setPreviewDataset] = useState<any | null>(null);
    const [previewData, setPreviewData] = useState<any | null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    // Edit State
    const [editDataset, setEditDataset] = useState<any | null>(null);
    const [editForm, setEditForm] = useState({ name: '', description: '' });
    const [editLoading, setEditLoading] = useState(false);

    // Delete State
    const [deleteDataset, setDeleteDataset] = useState<any | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    // Search and Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [filterSource, setFilterSource] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

    useEffect(() => {
        fetchDatasets();
    }, [workspaceId]);

    useEffect(() => {
        if (isImportOpen) {
            fetchFiles(currentFolderId);
        }
    }, [isImportOpen, currentFolderId, workspaceId]);

    const fetchDatasets = async () => {
        if (!workspaceId) return;
        setLoading(true);
        try {
            const res = await dataApi.getDatasets();
            setDatasets(res.data);
        } catch (error: any) {
            toast.error(`Failed to fetch datasets: ${error.response?.data?.detail || ""}`);
        } finally {
            setLoading(false);
        }
    };

    const fetchFiles = async (folderId: string | null = null) => {
        if (!workspaceId) return;
        try {
            const res = await fileApi.list(workspaceId, folderId);
            setFiles(res.data);
        } catch (error: any) {
            console.error("Failed to fetch files", error);
            const detail = error.response?.data?.detail || "Could not load files";
            toast.error(`Error: ${detail}`);
        }
    };

    const navigateToFolder = (folder: any) => {
        setCurrentFolderId(folder.id);
        setBreadcrumbs([...breadcrumbs, { id: folder.id, name: folder.filename }]);
    };

    const navigateToBreadcrumb = (index: number) => {
        const newBreadcrumbs = breadcrumbs.slice(0, index + 1);
        const target = newBreadcrumbs[index];
        setBreadcrumbs(newBreadcrumbs);
        setCurrentFolderId(target.id);
    };

    const handleFileSelect = (file: any) => {
        if (file.filename.endsWith('.csv') || file.filename.endsWith('.xlsx')) {
            setSelectedFile(file);
        } else {
            toast.error("Please select a CSV or Excel file");
        }
    };

    const goToMetadata = () => {
        if (!selectedFile) return toast.error("Please select a file first");
        setNewDataset({
            ...newDataset,
            name: selectedFile.filename.replace(/\.[^/.]+$/, ""),
            source_id: selectedFile.id
        });
        setImportStep('metadata');
    };

    const resetImport = () => {
        setImportStep('file');
        setCurrentFolderId(null);
        setBreadcrumbs([{ id: null, name: 'Root' }]);
        setSelectedFile(null);
        setNewDataset({ name: '', description: '', source_id: '' });
    };

    const handleImport = async () => {
        if (!newDataset.name || !newDataset.source_id) {
            return toast.error("Name and Source File are required");
        }
        setImportLoading(true);
        try {
            await dataApi.importFile({
                ...newDataset,
                source_type: 'file'
            });
            toast.success("Dataset imported successfully");
            setIsImportOpen(false);
            fetchDatasets();
            resetImport();
        } catch (error) {
            toast.error("Failed to import dataset");
        } finally {
            setImportLoading(false);
        }
    };

    // --- Preview ---
    const handlePreview = async (ds: any) => {
        setPreviewDataset(ds);
        setPreviewData(null);
        setPreviewLoading(true);
        try {
            const res = await dataApi.previewDataset(ds.id);
            setPreviewData(res.data);
        } catch (error) {
            toast.error("Failed to load data preview");
        } finally {
            setPreviewLoading(false);
        }
    };

    // --- Edit ---
    const openEdit = (ds: any, e: React.MouseEvent) => {
        e.stopPropagation();
        setEditDataset(ds);
        setEditForm({ name: ds.name, description: ds.description || '' });
    };

    const handleEdit = async () => {
        if (!editDataset || !editForm.name.trim()) return toast.error("Name is required");
        setEditLoading(true);
        try {
            await dataApi.updateDataset(editDataset.id, editForm);
            toast.success("Dataset updated");
            setEditDataset(null);
            fetchDatasets();
        } catch (error) {
            toast.error("Failed to update dataset");
        } finally {
            setEditLoading(false);
        }
    };

    // --- Delete ---
    const openDelete = (ds: any, e: React.MouseEvent) => {
        e.stopPropagation();
        setDeleteDataset(ds);
    };

    const handleDelete = async () => {
        if (!deleteDataset) return;
        setDeleteLoading(true);
        try {
            await dataApi.deleteDataset(deleteDataset.id);
            toast.success("Dataset deleted");
            setDeleteDataset(null);
            fetchDatasets();
        } catch (error) {
            toast.error("Failed to delete dataset");
        } finally {
            setDeleteLoading(false);
        }
    };

    // Filtered Datasets
    const filteredDatasets = useMemo(() => {
        let result = datasets.filter(ds => {
            const matchesSearch = ds.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                ds.description?.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesSource = filterSource === 'all' || ds.source_type === filterSource;
            return matchesSearch && matchesSource;
        });

        return result.sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            const dateA = new Date(a.updated_at || a.created_at).getTime();
            const dateB = new Date(b.updated_at || b.created_at).getTime();
            return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
        });
    }, [datasets, searchQuery, filterSource, sortBy]);

    // Stats
    const stats = useMemo(() => {
        return {
            total: datasets.length,
            totalRows: datasets.reduce((acc, ds) => acc + (ds.resource_metadata?.num_rows || 0), 0),
            totalSize: datasets.reduce((acc, ds) => acc + (ds.resource_metadata?.size_bytes || 0), 0),
            uniqueSources: new Set(datasets.map(ds => ds.source_id)).size
        };
    }, [datasets]);

    return (
        <div className="relative min-h-screen -m-8 p-8 overflow-hidden bg-[#F9FAFB]">
            {/* Background Grid - Linear Squares like other pages */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.03]"
                style={{
                    backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`,
                    backgroundSize: '40px 40px'
                }}
            />

            <div className="relative z-10 space-y-10 animate-in fade-in duration-500">
                {/* Header Section */}
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-500 border border-zinc-200 tracking-wider uppercase">
                            DATA ASSETS
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Datasets</h1>
                        <p className="text-zinc-500 text-sm font-medium">Manage your processed data assets and raw resource collections for this workspace.</p>
                    </div>
                    <Dialog open={isImportOpen} onOpenChange={(open) => {
                        setIsImportOpen(open);
                        if (!open) resetImport();
                    }}>
                        <DialogTrigger asChild>
                            <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg px-5 h-10 font-bold shadow-sm">
                                <Plus className="mr-2 h-4 w-4" />
                                Import Dataset
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white rounded-2xl sm:max-w-2xl shadow-2xl p-0 overflow-hidden border">
                            <DialogHeader className="p-8 pb-4">
                                <DialogTitle className="text-xl font-bold">
                                    {importStep === 'file' ? 'Select Data Source' : 'Metadata Configuration'}
                                </DialogTitle>
                                <DialogDescription className="text-zinc-500 text-sm mt-1">
                                    {importStep === 'file'
                                        ? 'Browse your workspace storage to find the file you want to analyze.'
                                        : 'Define how this dataset should appear in your catalog.'}
                                </DialogDescription>
                            </DialogHeader>

                            {importStep === 'file' ? (
                                <div className="flex flex-col h-[520px]">
                                    {/* Breadcrumbs */}
                                    <div className="px-8 py-2 flex items-center gap-1 overflow-x-auto no-scrollbar border-y border-zinc-100 bg-zinc-50/50">
                                        {breadcrumbs.map((crumb, i) => (
                                            <React.Fragment key={crumb.id || 'root'}>
                                                <button
                                                    onClick={() => navigateToBreadcrumb(i)}
                                                    className={`text-[10px] font-bold whitespace-nowrap px-2 py-1 rounded-md transition-all ${i === breadcrumbs.length - 1 ? 'text-zinc-900 bg-white border border-zinc-200' : 'text-zinc-400 hover:text-zinc-600'}`}
                                                >
                                                    {crumb.name}
                                                </button>
                                                {i < breadcrumbs.length - 1 && <ChevronRight className="h-3 w-3 text-zinc-300 shrink-0" />}
                                            </React.Fragment>
                                        ))}
                                    </div>

                                    {/* File List */}
                                    <div className="flex-1 overflow-y-auto p-4 px-8">
                                        <div className="grid grid-cols-1 gap-1">
                                            {files.length === 0 ? (
                                                <div className="py-20 text-center">
                                                    <Folder className="h-8 w-8 text-zinc-200 mx-auto mb-3" />
                                                    <p className="text-zinc-400 text-sm font-medium">Folder is empty</p>
                                                </div>
                                            ) : files.map(file => (
                                                <div
                                                    key={file.id}
                                                    onClick={() => {
                                                        if (file.is_folder) navigateToFolder(file);
                                                        else handleFileSelect(file);
                                                    }}
                                                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${selectedFile?.id === file.id
                                                        ? 'bg-zinc-900 border-zinc-900 text-white shadow-lg'
                                                        : 'hover:bg-zinc-50 border-transparent text-zinc-600 hover:text-zinc-900'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg ${selectedFile?.id === file.id ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                                                            {file.is_folder ? (
                                                                <Folder className="h-4 w-4" />
                                                            ) : (
                                                                <FileText className="h-4 w-4" />
                                                            )}
                                                        </div>
                                                        <p className="text-sm font-semibold truncate max-w-[300px]">{file.filename}</p>
                                                    </div>
                                                    {!file.is_folder && selectedFile?.id === file.id && <Plus className="h-4 w-4" />}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-8 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/50">
                                        <p className="text-xs text-zinc-500 font-medium">
                                            {selectedFile ? `Selected: ${selectedFile.filename}` : "Select a file to continue"}
                                        </p>
                                        <Button
                                            onClick={goToMetadata}
                                            disabled={!selectedFile}
                                            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg h-10 px-6 font-bold"
                                        >
                                            Next
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    <div className="p-8 space-y-6">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Display Name</Label>
                                            <Input
                                                value={newDataset.name}
                                                onChange={(e) => setNewDataset({ ...newDataset, name: e.target.value })}
                                                className="h-11 bg-zinc-50 border-zinc-200 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-zinc-900/5 transition-all"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Description</Label>
                                            <Input
                                                value={newDataset.description}
                                                onChange={(e) => setNewDataset({ ...newDataset, description: e.target.value })}
                                                className="h-11 bg-zinc-50 border-zinc-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-zinc-900/5 transition-all"
                                            />
                                        </div>
                                        <div className="p-4 rounded-xl bg-zinc-100 flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center border border-zinc-200">
                                                <FileCode className="h-5 w-5 text-indigo-500" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Source Path</p>
                                                <p className="text-sm font-bold truncate">{selectedFile?.filename}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-8 border-t border-zinc-100 flex items-center gap-3 bg-zinc-50/50">
                                        <Button
                                            variant="ghost"
                                            onClick={() => setImportStep('file')}
                                            className="h-10 rounded-lg font-bold px-4"
                                        >
                                            Back
                                        </Button>
                                        <Button
                                            onClick={handleImport}
                                            disabled={importLoading}
                                            className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg h-10 font-bold"
                                        >
                                            {importLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                                            Finalize & Index
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total Datasets</p>
                        <h3 className="text-3xl font-black text-zinc-900">{stats.total}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Indexed Records</p>
                        <h3 className="text-3xl font-black text-zinc-900">{stats.totalRows.toLocaleString()}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Cumulative Storage</p>
                        <h3 className="text-3xl font-black text-zinc-900">{formatFileSize(stats.totalSize)}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2 text-indigo-600">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Unique Sources</p>
                        <h3 className="text-3xl font-black">{stats.uniqueSources}</h3>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative group flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <Input
                            placeholder="Search datasets..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-10 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-zinc-200 shadow-sm">
                            <div className="flex items-center px-3 py-1 gap-2 border-r border-zinc-100">
                                <Filter size={12} className="text-zinc-400" />
                                <select
                                    value={filterSource}
                                    onChange={(e) => setFilterSource(e.target.value)}
                                    className="text-xs font-bold bg-transparent border-none focus:ring-0 p-0 text-zinc-600 outline-none cursor-pointer"
                                >
                                    <option value="all">All Sources</option>
                                    <option value="file">Local File</option>
                                    <option value="sql">Remote SQL</option>
                                </select>
                            </div>
                            <div className="flex items-center px-3 py-1 gap-2">
                                <ArrowUpDown size={12} className="text-zinc-400" />
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as any)}
                                    className="text-xs font-bold bg-transparent border-none focus:ring-0 p-0 text-zinc-600 outline-none cursor-pointer"
                                >
                                    <option value="newest">Newest First</option>
                                    <option value="oldest">Oldest First</option>
                                    <option value="name">Name A-Z</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-zinc-200 shadow-sm">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewMode('grid')}
                                className={cn("rounded-lg px-3 h-8", viewMode === 'grid' ? "bg-zinc-100 text-zinc-900 font-bold" : "text-zinc-400")}
                            >
                                <LayoutGrid className="h-4 w-4 mr-2" /> Grid
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setViewMode('table')}
                                className={cn("rounded-lg px-3 h-8", viewMode === 'table' ? "bg-zinc-100 text-zinc-900 font-bold" : "text-zinc-400")}
                            >
                                <List className="h-4 w-4 mr-2" /> Table
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Sources Content */}
                <div className="pb-20">
                    {
                        loading ? (
                            <div className="col-span-full py-20 text-center">
                                <Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-200" />
                            </div>
                        ) : filteredDatasets.length === 0 ? (
                            <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-zinc-200">
                                <h3 className="text-xl font-bold text-zinc-900">No datasets found</h3>
                                <p className="text-zinc-400 mt-2 font-medium text-sm">Import your first dataset to start analysis.</p>
                            </div>
                        ) : viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredDatasets.map((ds) => (
                                    <Card
                                        key={ds.id}
                                        onClick={() => handlePreview(ds)}
                                        className="group relative bg-white border-none rounded-2xl shadow-sm hover:shadow-md transition-all p-8 space-y-8 cursor-pointer border border-transparent hover:border-zinc-100"
                                    >
                                        {/* Card Top */}
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-zinc-50 rounded-xl group-hover:bg-zinc-100 transition-colors">
                                                    <TableIcon className="h-5 w-5 text-zinc-400" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-base text-zinc-900 line-clamp-1">{ds.name}</h3>
                                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">
                                                        {ds.source_type === 'file' ? `${ds.source_id.split('.').pop()} DATASET` : ds.source_type}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-50 text-[10px] font-bold text-emerald-600 border border-emerald-100">
                                                <div className="h-1 w-1 rounded-full bg-emerald-500" />
                                                Indexed
                                            </div>
                                        </div>

                                        {/* Card Middle - Properties */}
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest leading-none">Dimensions</p>
                                                    <p className="text-[11px] font-bold text-zinc-700 mt-1.5 flex items-center gap-2">
                                                        <LayoutGrid size={10} className="text-zinc-400" />
                                                        {ds.resource_metadata?.num_rows ? `${ds.resource_metadata.num_rows} Rows` : 'Scanning...'}
                                                    </p>
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest leading-none">Disk Size</p>
                                                    <p className="text-[11px] font-bold text-zinc-700 mt-1.5 flex items-center gap-2">
                                                        <FileCode size={10} className="text-zinc-400" />
                                                        {ds.resource_metadata?.size_bytes ? formatFileSize(ds.resource_metadata.size_bytes) : '---'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Column Schema</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {ds.resource_metadata?.column_names ? (
                                                        ds.resource_metadata.column_names.slice(0, 4).map((col: string) => (
                                                            <span key={col} className="px-2 py-0.5 rounded-md bg-zinc-50 text-[10px] font-bold text-zinc-500 border border-zinc-100 truncate max-w-[80px]">
                                                                {col}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-[10px] font-medium text-zinc-400 italic">No schema mapped</span>
                                                    )}
                                                    {ds.resource_metadata?.column_names?.length > 4 && (
                                                        <span className="text-[10px] font-bold text-zinc-300">+{ds.resource_metadata.column_names.length - 4} more</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Card Bottom - Stats & Actions */}
                                        <div className="pt-6 border-t border-zinc-100 flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400">
                                                    <Clock className="h-3 w-3" />
                                                    {new Date(ds.updated_at || ds.created_at).toLocaleDateString()}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-300 hover:text-zinc-900 hover:bg-zinc-100" onClick={(e) => { e.stopPropagation(); fetchDatasets(); }}>
                                                    <RefreshCw className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-300 hover:text-red-600 hover:bg-red-50" onClick={(e) => openDelete(ds, e)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-300 hover:text-zinc-900 hover:bg-zinc-100" onClick={(e) => openEdit(ds, e)}>
                                                    <Settings className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-zinc-50">
                                        <TableRow className="hover:bg-transparent border-zinc-200">
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Name & ID</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Status</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Dimensions</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Columns Preview</TableHead>
                                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12 text-right">Created</TableHead>
                                            <TableHead className="w-[120px]"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredDatasets.map(ds => (
                                            <TableRow
                                                key={ds.id}
                                                className="group cursor-pointer hover:bg-zinc-50/50 border-zinc-100 transition-colors"
                                                onClick={() => handlePreview(ds)}
                                            >
                                                <TableCell className="py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center shrink-0 border border-zinc-100 mix-blend-multiply">
                                                            <TableIcon className="h-4 w-4 text-zinc-400" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-zinc-900 leading-none">{ds.name}</p>
                                                            <p className="text-[10px] text-zinc-400 mt-1 font-medium">{ds.id.substring(0, 8)}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-100">
                                                        <div className="h-1 w-1 rounded-full bg-emerald-500" />
                                                        Indexed
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-tight">
                                                            {ds.resource_metadata?.num_rows ? `${ds.resource_metadata.num_rows} Records` : 'Indexing...'}
                                                        </span>
                                                        <span className="text-xs font-bold text-zinc-900 mt-1">
                                                            {ds.resource_metadata?.size_bytes ? formatFileSize(ds.resource_metadata.size_bytes) : '0 B'}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1 overflow-hidden max-w-[200px]">
                                                        {ds.resource_metadata?.column_names?.slice(0, 3).map((c: string) => (
                                                            <span key={c} className="px-1.5 py-0.5 rounded bg-zinc-100 text-[9px] font-bold text-zinc-500 border border-zinc-200 whitespace-nowrap">
                                                                {c}
                                                            </span>
                                                        ))}
                                                        {(ds.resource_metadata?.column_names?.length || 0) > 3 && <span className="text-[9px] font-bold text-zinc-300">...</span>}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-zinc-700">
                                                        <Clock size={10} className="text-zinc-400" />
                                                        {new Date(ds.updated_at || ds.created_at).toLocaleDateString()}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100" onClick={(e) => { e.stopPropagation(); fetchDatasets(); }}>
                                                            <RefreshCw className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50" onClick={(e) => openDelete(ds, e)}>
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100" onClick={(e) => openEdit(ds, e)}>
                                                            <Settings className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                </div>
            </div>

            {/* ========== PREVIEW DIALOG ========== */}
            <Dialog open={!!previewDataset} onOpenChange={(open) => { if (!open) { setPreviewDataset(null); setPreviewData(null); } }}>
                <DialogContent className="bg-white rounded-2xl sm:max-w-6xl shadow-2xl p-0 overflow-hidden border flex flex-col max-h-[90vh]">
                    <DialogHeader className="p-8 pb-6 border-b border-zinc-100 flex-row items-center justify-between space-y-0">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-zinc-900 text-white rounded-xl shadow-lg">
                                <Eye className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-bold">{previewDataset?.name}</DialogTitle>
                                <DialogDescription className="text-xs font-medium text-zinc-500 mt-0.5">
                                    Dataset Preview • {previewDataset?.source_type === 'file' ? 'CSV/Excel Table' : 'External Data'}
                                </DialogDescription>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setPreviewDataset(null)} className="rounded-lg h-10 w-10">
                            <X className="h-5 w-5" />
                        </Button>
                    </DialogHeader>

                    <div className="flex-1 overflow-auto p-8">
                        {previewLoading ? (
                            <div className="py-20 text-center">
                                <Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-200" />
                                <p className="mt-4 text-sm font-bold text-zinc-900">Loading records...</p>
                            </div>
                        ) : previewData?.preview_type === 'table' && previewData?.table_data ? (
                            <div className="border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="bg-zinc-50 px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
                                    <div className="flex items-center gap-6">
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">
                                            <span className="text-zinc-900 block mt-1">{previewData.table_data.columns?.length || 0} Columns</span>
                                        </div>
                                        <div className="w-px h-6 bg-zinc-200" />
                                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none">
                                            <span className="text-zinc-900 block mt-1">{previewData.table_data.total_rows || 0} Rows</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100 uppercase tracking-widest">
                                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Live Data Stream
                                    </div>
                                </div>
                                <div className="overflow-auto max-h-[50vh]">
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-zinc-50/50 sticky top-0 z-10">
                                                <TableHead className="text-[9px] font-black uppercase tracking-widest text-zinc-400 px-6 py-4 w-12 text-center border-r">#</TableHead>
                                                {previewData.table_data.columns?.map((col: string) => (
                                                    <TableHead key={col} className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 px-6 py-4 min-w-[150px]">
                                                        {col}
                                                        <span className="block text-[8px] font-bold text-zinc-400 mt-1 normal-case leading-none">
                                                            {previewData.table_data.dtypes?.[col]?.replace('dtype(', '').replace(')', '') || 'string'}
                                                        </span>
                                                    </TableHead>
                                                ))}
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {previewData.table_data.rows?.map((row: any, i: number) => (
                                                <TableRow key={i} className="hover:bg-zinc-50 group transition-colors border-b border-zinc-100 last:border-0">
                                                    <TableCell className="text-[9px] font-bold text-zinc-300 text-center px-6 py-3.5 border-r border-zinc-100">{i + 1}</TableCell>
                                                    {previewData.table_data.columns?.map((col: string) => (
                                                        <TableCell key={col} className="text-sm text-zinc-800 px-6 py-3.5 font-medium tabular-nums">
                                                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : <span className="text-zinc-200 italic">-</span>}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        ) : previewData?.preview_type === 'text' ? (
                            <div className="bg-zinc-950 rounded-xl p-6 overflow-hidden border border-zinc-800 shadow-2xl">
                                <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-4">
                                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Raw Data Buffer</div>
                                    <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-900 px-2 py-1 rounded">UTF-8</div>
                                </div>
                                <pre className="text-zinc-300 text-xs font-mono leading-relaxed overflow-auto max-h-[50vh]">
                                    {previewData.content || previewData.text_content}
                                </pre>
                            </div>
                        ) : previewData?.preview_type === 'image' ? (
                            <div className="flex justify-center p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                                <img src={`data:${previewData.metadata?.content_type || 'image/png'};base64,${previewData.content}`} alt="Preview" className="max-h-[50vh] rounded-lg shadow-lg" />
                            </div>
                        ) : (
                            <div className="py-20 text-center">
                                <Database className="h-8 w-8 mx-auto mb-4 text-zinc-200" />
                                <p className="text-sm font-bold text-zinc-900">Format Incompatibility</p>
                                <p className="text-xs text-zinc-500 mt-1">
                                    {previewData?.metadata?.error || "Unable to generate a preview for this resource."}
                                </p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* ========== EDIT DIALOG ========== */}
            <Dialog open={!!editDataset} onOpenChange={(open) => { if (!open) setEditDataset(null); }}>
                <DialogContent className="bg-white rounded-2xl sm:max-w-md shadow-2xl p-0 overflow-hidden border">
                    <DialogHeader className="p-8 pb-4">
                        <DialogTitle className="text-xl font-bold flex items-center gap-3">
                            <div className="p-2 bg-zinc-900 text-white rounded-lg">
                                <Pencil className="h-4 w-4" />
                            </div>
                            Update Registry
                        </DialogTitle>
                        <DialogDescription className="text-zinc-500 text-sm mt-1">
                            Modify the metadata and indexing information for this asset.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-8 pt-4 space-y-6">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-zinc-500">Resource Name</Label>
                            <Input
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                className="h-11 bg-zinc-50 border-zinc-200 rounded-lg text-sm font-semibold"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-zinc-500">Description</Label>
                            <Input
                                value={editForm.description}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                className="h-11 bg-zinc-50 border-zinc-200 rounded-lg text-sm font-medium"
                            />
                        </div>
                    </div>
                    <div className="p-8 border-t border-zinc-100 flex items-center gap-3 bg-zinc-50/50">
                        <Button variant="ghost" onClick={() => setEditDataset(null)} className="h-10 rounded-lg font-bold">
                            Cancel
                        </Button>
                        <Button
                            onClick={handleEdit}
                            disabled={editLoading}
                            className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg h-10 font-bold"
                        >
                            Apply Changes
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ========== DELETE DIALOG (MATCH Screenshot) ========== */}
            <Dialog open={!!deleteDataset} onOpenChange={(open) => { if (!open) setDeleteDataset(null); }}>
                <DialogContent className="bg-white rounded-[2rem] sm:max-w-[440px] shadow-2xl p-0 overflow-hidden border-none transition-all">
                    <div className="relative p-12 text-center flex flex-col items-center">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteDataset(null)}
                            className="absolute right-6 top-6 h-8 w-8 text-zinc-400 hover:text-zinc-900 transition-colors"
                        >
                            <X className="h-5 w-5" />
                        </Button>

                        <div className="h-20 w-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-8 border border-red-100">
                            <Trash2 className="h-10 w-10" />
                        </div>

                        <DialogHeader className="flex flex-col items-center p-0 space-y-0">
                            <DialogTitle className="text-2xl font-black text-zinc-900 tracking-tight mb-4 mt-0">
                                Remove Data Asset
                            </DialogTitle>
                            <DialogDescription className="text-zinc-500 font-medium text-base mb-10 leading-relaxed px-2">
                                Are you certain you want to remove <span className="text-zinc-900 font-bold underline decoration-red-500/20 underline-offset-4 decoration-2">{deleteDataset?.name}</span>?
                                The indexed records will be purged from the registry.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="w-full space-y-4">
                            <Button
                                onClick={handleDelete}
                                disabled={deleteLoading}
                                className="w-full bg-[#E11D48] hover:bg-[#BE123C] text-white rounded-2xl h-14 font-black shadow-xl shadow-red-200 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
                            >
                                {deleteLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Trash2 className="h-5 w-5" />}
                                Purge Asset
                            </Button>

                            <button
                                onClick={() => setDeleteDataset(null)}
                                className="text-zinc-400 hover:text-zinc-900 text-sm font-bold transition-colors py-2"
                            >
                                Cancel and Keep
                            </button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Datasets;
