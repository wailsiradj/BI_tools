import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
    addEdge,
    Background,
    Controls,
    MiniMap,
    applyEdgeChanges,
    applyNodeChanges,
    type Node,
    type Edge,
    type Connection
} from 'reactflow';
import 'reactflow/dist/style.css';
import { dataApi } from '../services/api';
import {
    Layers, Cpu, CheckCircle2, XCircle,
    ArrowLeft, Layout, Terminal,
    Database, Plus, Search, LayoutGrid, List, Play, Save, Settings, Trash2, ArrowRight, Loader2, Scissors, Type, Filter, X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
    Dialog, DialogContent, DialogDescription,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { toast } from 'sonner';

const Pipelines = () => {
    // --- State: Navigation ---
    const [activePipeline, setActivePipeline] = useState<any | null>(null);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createStep, setCreateStep] = useState<'resource' | 'metadata'>('resource');

    // --- State: List View ---
    const [pipelines, setPipelines] = useState<any[]>([]);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

    // --- State: Create Form ---
    const [selectedDatasetIds, setSelectedDatasetIds] = useState<string[]>([]);
    const [newPipeline, setNewPipeline] = useState({
        name: '',
        description: '',
    });
    const [createLoading, setCreateLoading] = useState(false);

    // --- State: Designer ---
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    // --- Fetch Data ---
    const fetchData = async () => {
        setLoading(true);
        try {
            const [pRes, dRes] = await Promise.all([
                dataApi.getPipelines(),
                dataApi.getDatasets()
            ]);
            setPipelines(pRes.data);
            setDatasets(dRes.data);
        } catch (error) {
            toast.error("Failed to sync platform data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const stats = useMemo(() => {
        return {
            total: pipelines.length,
            running: pipelines.filter(p => p.status === 'running').length,
            drafts: pipelines.filter(p => p.status === 'draft' || !p.status).length
        };
    }, [pipelines]);

    const statusConfig: Record<string, any> = {
        draft: { label: 'Draft', color: 'bg-zinc-100', text: 'text-zinc-600', icon: Scissors },
        running: { label: 'Running', color: 'bg-emerald-50', text: 'text-emerald-700', icon: Play },
        completed: { label: 'Completed', color: 'bg-blue-50', text: 'text-blue-700', icon: CheckCircle2 },
        error: { label: 'Error', color: 'bg-red-50', text: 'text-red-700', icon: XCircle }
    };

    // --- Creation Flow ---
    const toggleDataset = (id: string) => {
        setSelectedDatasetIds(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
        );
    };

    const handleCreate = async () => {
        if (!newPipeline.name || selectedDatasetIds.length === 0) {
            return toast.error("Name and Source Dataset are required");
        }
        setCreateLoading(true);
        try {
            const res = await dataApi.createPipeline({
                name: newPipeline.name,
                description: newPipeline.description,
                dataset_id: selectedDatasetIds[0], // Supporting 1 dataset for now per API
                structure: {
                    nodes: [
                        {
                            id: 'source-1',
                            type: 'input',
                            data: { label: 'Source Dataset' },
                            position: { x: 50, y: 50 },
                            style: {
                                background: '#18181b',
                                color: '#fff',
                                borderRadius: '12px',
                                padding: '10px',
                                fontSize: '11px',
                                fontWeight: 'bold'
                            }
                        }
                    ],
                    edges: [],
                    steps: []
                }
            });
            toast.success("Pipeline provisioned successfully");
            setIsCreateOpen(false);
            fetchData();
            // Auto-enter designer
            handleOpenDesigner(res.data);
        } catch (error) {
            toast.error("Failed to create pipeline");
        } finally {
            setCreateLoading(false);
        }
    };

    const handleOpenDesigner = (pipeline: any) => {
        setActivePipeline(pipeline);
        setNodes(pipeline.structure?.nodes || []);
        setEdges(pipeline.structure?.edges || []);
    };

    // --- Designer Actions ---
    const onNodesChange = useCallback(
        (changes: any) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );
    const onEdgesChange = useCallback(
        (changes: any) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );
    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        []
    );

    const addNode = (type: string) => {
        const newNode: Node = {
            id: `node-${Date.now()}`,
            data: { label: type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') },
            position: { x: 300, y: 100 },
            style: {
                background: '#fff',
                border: '1.5px solid #e4e4e7',
                borderRadius: '14px',
                padding: '12px',
                fontSize: '11px',
                fontWeight: '700',
                color: '#18181b',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                minWidth: '160px'
            }
        };
        setNodes((nds) => nds.concat(newNode));
    };

    const handleSave = async () => {
        if (!activePipeline) return;
        setIsSaving(true);
        try {
            await dataApi.updatePipeline(activePipeline.id, {
                structure: { nodes, edges, steps: [] }
            });
            toast.success("Flow structure synchronized");
        } catch (error) {
            toast.error("Sync failed");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this pipeline?")) return;
        try {
            await dataApi.deletePipeline(id);
            toast.success("Pipeline decommissioned");
            fetchData();
        } catch (error) {
            toast.error("Failed to delete pipeline");
        }
    };

    const filteredPipelines = useMemo(() => {
        return pipelines.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [pipelines, searchQuery]);

    // --- Render: Designer View ---
    if (activePipeline) {
        return (
            <div className="relative h-[calc(100vh-80px)] -m-8 flex flex-col bg-[#F9FAFB] animate-in fade-in duration-500">
                {/* Designer Header */}
                <div className="flex items-center justify-between px-8 py-4 bg-white border-b border-zinc-200 z-20">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setActivePipeline(null)}
                            className="rounded-xl hover:bg-zinc-100"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div className="h-6 w-px bg-zinc-200" />
                        <div>
                            <h2 className="text-sm font-black text-zinc-900 leading-none">{activePipeline.name}</h2>
                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1">
                                Workspace Pipeline • {activePipeline.id.substring(0, 8).toUpperCase()}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handleSave}
                            disabled={isSaving}
                            className="rounded-xl font-bold h-10 border-zinc-200"
                        >
                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            Sync Flow
                        </Button>
                        <Button
                            onClick={() => toast.info("Execution core warming up...")}
                            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-10 px-6 font-bold shadow-lg shadow-zinc-900/10"
                        >
                            <Play className="h-4 w-4 mr-2 fill-current" />
                            Run Stream
                        </Button>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    {/* Node Sidebar */}
                    <div className="w-72 bg-white border-r border-zinc-200 p-6 flex flex-col gap-6 z-10 shadow-sm">
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-1">Logic Operators</h3>
                            <div className="grid grid-cols-1 gap-2">
                                {[
                                    { id: 'rename', label: 'Rename Column', icon: <Type className="h-4 w-4" />, color: 'text-blue-500' },
                                    { id: 'filter', label: 'Condition Filter', icon: <Filter className="h-4 w-4" />, color: 'text-amber-500' },
                                    { id: 'cleanup', label: 'Null Removal', icon: <Scissors className="h-4 w-4" />, color: 'text-emerald-500' },
                                    { id: 'aggregate', label: 'Aggregation', icon: <Layers className="h-4 w-4" />, color: 'text-indigo-500' },
                                ].map(op => (
                                    <button
                                        key={op.id}
                                        onClick={() => addNode(op.id)}
                                        className="flex items-center gap-3 p-3 rounded-xl border border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 transition-all text-left group"
                                    >
                                        <div className={`p-2 rounded-lg bg-zinc-50 group-hover:bg-white transition-colors ${op.color}`}>
                                            {op.icon}
                                        </div>
                                        <span className="text-xs font-bold text-zinc-700">{op.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-zinc-100 italic">
                            <p className="text-[10px] text-zinc-400 font-medium leading-relaxed">
                                Connect nodes by dragging handles. Data flows from left to right through the execution engine.
                            </p>
                        </div>
                    </div>

                    {/* Canvas Area */}
                    <div className="flex-1 relative bg-[#F9FAFB] overflow-hidden">
                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            onNodesChange={onNodesChange}
                            onEdgesChange={onEdgesChange}
                            onConnect={onConnect}
                            fitView
                        >
                            <Background color="#000" gap={30} size={1} />
                            <Controls className="!bg-white !border-zinc-200 !rounded-xl !shadow-lg" />
                            <MiniMap
                                className="!bg-white !border-zinc-200 !rounded-2xl !shadow-2xl"
                                maskColor="rgb(0, 0, 0, 0.02)"
                                nodeStrokeWidth={3}
                                nodeBorderRadius={8}
                            />
                        </ReactFlow>
                    </div>
                </div>
            </div>
        );
    }

    // --- Render: Dashboard View ---
    return (
        <div className="relative min-h-screen -m-8 p-8 overflow-hidden bg-[#F9FAFB]">
            {/* Background Grid */}
            <div
                className="absolute inset-0 pointer-events-none opacity-[0.03]"
                style={{
                    backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`,
                    backgroundSize: '40px 40px'
                }}
            />

            <div className="relative z-10 space-y-10 animate-in fade-in duration-500">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-500 border border-zinc-200 tracking-wider uppercase">
                            DATA PROCESSING
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Pipelines</h1>
                        <p className="text-zinc-500 text-sm font-medium">Design and automate your data cleaning and transformation workflows.</p>
                    </div>
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg px-5 h-10 font-bold shadow-sm">
                                <Plus className="mr-2 h-4 w-4" /> New Pipeline
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white rounded-2xl sm:max-w-3xl shadow-2xl p-0 overflow-hidden border">
                            <DialogHeader className="p-8 pb-4">
                                <DialogTitle className="text-xl font-bold">
                                    {createStep === 'resource' ? 'Select Data Sources' : 'Pipeline Metadata'}
                                </DialogTitle>
                                <DialogDescription className="text-zinc-500 text-sm mt-1">
                                    {createStep === 'resource'
                                        ? 'Choose the datasets you want to connect to this logic flow.'
                                        : 'Define the deployment identity for this transformation sequence.'}
                                </DialogDescription>
                            </DialogHeader>

                            {createStep === 'resource' ? (
                                <div className="flex flex-col h-[500px]">
                                    <div className="px-8 flex-1 overflow-y-auto pt-2 pb-8">
                                        <div className="grid grid-cols-2 gap-3">
                                            {datasets.length === 0 ? (
                                                <div className="col-span-2 py-20 text-center border-2 border-dashed border-zinc-100 rounded-3xl">
                                                    <Database className="h-8 w-8 text-zinc-200 mx-auto mb-3" />
                                                    <p className="text-zinc-400 text-sm font-bold">No active datasets found</p>
                                                </div>
                                            ) : datasets.map(ds => (
                                                <div
                                                    key={ds.id}
                                                    onClick={() => toggleDataset(ds.id)}
                                                    className={cn(
                                                        "p-4 rounded-2xl cursor-pointer transition-all border-2 flex flex-col gap-3",
                                                        selectedDatasetIds.includes(ds.id)
                                                            ? 'bg-zinc-900 border-zinc-900 shadow-xl'
                                                            : 'bg-white border-zinc-100 hover:border-zinc-200'
                                                    )}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className={cn("p-2 rounded-lg", selectedDatasetIds.includes(ds.id) ? 'bg-zinc-800' : 'bg-zinc-50')}>
                                                            <TableIcon className={cn("h-4 w-4", selectedDatasetIds.includes(ds.id) ? 'text-white' : 'text-zinc-400')} />
                                                        </div>
                                                        {selectedDatasetIds.includes(ds.id) && (
                                                            <div className="h-4 w-4 rounded-full bg-white flex items-center justify-center">
                                                                <X className="h-2 w-2 text-zinc-900" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className={cn("text-sm font-bold truncate", selectedDatasetIds.includes(ds.id) ? 'text-white' : 'text-zinc-900')}>{ds.name}</p>
                                                        <p className={cn("text-[10px] font-bold uppercase tracking-widest", selectedDatasetIds.includes(ds.id) ? 'text-zinc-400' : 'text-zinc-400')}>{ds.source_type}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="p-8 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/30">
                                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">
                                            {selectedDatasetIds.length} Selection(s)
                                        </p>
                                        <Button
                                            disabled={selectedDatasetIds.length === 0}
                                            onClick={() => setCreateStep('metadata')}
                                            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-10 px-6 font-bold"
                                        >
                                            Continue
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    <div className="p-8 space-y-6">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Pipeline Name</Label>
                                            <Input
                                                autoFocus
                                                placeholder="e.g., Q1 Sales Consolidation"
                                                value={newPipeline.name}
                                                onChange={(e) => setNewPipeline({ ...newPipeline, name: e.target.value })}
                                                className="h-12 bg-zinc-50 border-zinc-200 rounded-xl text-sm font-bold shadow-inner"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Business Objective</Label>
                                            <Input
                                                placeholder="Briefly describe what this flow transforms..."
                                                value={newPipeline.description}
                                                onChange={(e) => setNewPipeline({ ...newPipeline, description: e.target.value })}
                                                className="h-12 bg-zinc-50 border-zinc-200 rounded-xl text-sm font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="p-8 border-t border-zinc-100 flex items-center gap-3 bg-zinc-50/30">
                                        <Button variant="ghost" onClick={() => setCreateStep('resource')} className="h-10 px-6 font-bold rounded-xl">
                                            Back
                                        </Button>
                                        <Button
                                            onClick={handleCreate}
                                            disabled={createLoading}
                                            className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-12 font-black shadow-xl shadow-zinc-900/10"
                                        >
                                            {createLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Terminal className="h-4 w-4 mr-2" />}
                                            Initialize Deployment
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-zinc-900" /> Total Pipelines
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="text-4xl font-black text-zinc-900">{stats.total}</div>
                            <p className="text-xs text-zinc-500 mt-1">Active workflows</p>
                        </CardContent>
                    </Card>
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Running
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="text-4xl font-black text-emerald-600">{stats.running}</div>
                            <p className="text-xs text-zinc-500 mt-1">Executing now</p>
                        </CardContent>
                    </Card>
                    <Card className="border-zinc-200 bg-white">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-500" /> Drafts
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <div className="text-4xl font-black text-amber-600">{stats.drafts}</div>
                            <p className="text-xs text-zinc-500 mt-1">Pending configuration</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Toolbar */}
                <div className="flex items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <Input
                            placeholder="Search pipelines..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-10 bg-white border-zinc-200 rounded-lg focus:ring-zinc-900"
                        />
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

                {/* Content */}
                {loading ? (
                    <div className="py-20 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-200" />
                    </div>
                ) : filteredPipelines.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-zinc-200">
                        <Layout className="h-8 w-8 text-zinc-100 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-zinc-900">No pipelines found</h3>
                        <p className="text-zinc-400 mt-1 font-medium text-sm">Create your first flow to automate data transformation.</p>
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPipelines.map(p => {
                            const status = statusConfig[p.status || 'draft'];
                            const StatusIcon = status.icon;
                            return (
                                <Card
                                    key={p.id}
                                    className="group border-zinc-200 hover:border-zinc-300 hover:shadow-xl transition-all duration-300 cursor-pointer bg-white overflow-hidden flex flex-col"
                                    onClick={() => handleOpenDesigner(p)}
                                >
                                    <CardHeader className="pb-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                    <Cpu className="h-5 w-5 text-white" />
                                                </div>
                                                <div>
                                                    <CardTitle className="text-sm font-bold text-zinc-900 line-clamp-1">{p.name}</CardTitle>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1", status.color, status.text)}>
                                                            <StatusIcon size={10} />
                                                            {status.label}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4 flex-1">
                                        <p className="text-zinc-500 text-xs font-medium line-clamp-2 min-h-[32px]">
                                            {p.description || "No description provided for this workflow."}
                                        </p>
                                        <div className="space-y-2 pt-2 border-t border-zinc-50">
                                            <div className="flex items-center justify-between text-[11px]">
                                                <span className="text-zinc-400 font-medium">Source Dataset</span>
                                                <span className="text-zinc-900 font-bold font-mono">
                                                    {datasets.find(d => d.id === p.dataset_id)?.name || 'Unknown'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-[11px]">
                                                <span className="text-zinc-400 font-medium">Modified</span>
                                                <span className="text-zinc-900 font-bold">
                                                    {new Date(p.updated_at || p.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <div className="px-6 py-4 bg-zinc-50/50 flex items-center justify-between border-t border-zinc-100 mt-auto">
                                        <div className="flex -space-x-1">
                                            {(p.structure?.nodes || []).slice(0, 3).map((n: any, i: number) => (
                                                <div key={i} className="w-5 h-5 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-[8px] font-black text-zinc-400 shadow-sm">
                                                    {n.type === 'input' ? 'IN' : 'OP'}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => handleDelete(e, p.id)}
                                                className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-zinc-400 hover:text-zinc-900"><Settings className="h-3.5 w-3.5" /></Button>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-zinc-50">
                                <TableRow className="hover:bg-transparent border-zinc-200">
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Name</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Status</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Source</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12 text-right">Last Modified</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPipelines.map(p => {
                                    const status = statusConfig[p.status || 'draft'];
                                    const StatusIcon = status.icon;
                                    return (
                                        <TableRow
                                            key={p.id}
                                            className="group cursor-pointer hover:bg-zinc-50/50 border-zinc-100"
                                            onClick={() => handleOpenDesigner(p)}
                                        >
                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center shrink-0">
                                                        <Cpu className="h-4 w-4 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-zinc-900 leading-none">{p.name}</p>
                                                        <p className="text-[10px] text-zinc-400 mt-1 font-medium">{p.id.substring(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1", status.color, status.text)}>
                                                    <StatusIcon size={10} />
                                                    {status.label}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <p className="text-xs font-bold text-zinc-600 font-mono">
                                                    {datasets.find(d => d.id === p.dataset_id)?.name || 'Unknown'}
                                                </p>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <p className="text-xs text-zinc-500 font-medium font-mono uppercase tracking-tight">
                                                    {new Date(p.updated_at || p.created_at).toLocaleDateString()}
                                                </p>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={(e) => handleDelete(e, p.id)}
                                                        className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </div>
        </div>
    );
};

// Helper Icon components (for components not yet abstracted)
const TableIcon = (props: any) => (
    <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M12 3v18" /><path d="M3 12h18" /><rect width="18" height="18" x="3" y="3" rx="2" />
    </svg>
);

export default Pipelines;
