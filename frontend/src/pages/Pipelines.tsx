import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import ReactFlow, {
    addEdge, Background, Controls, MiniMap, BackgroundVariant,
    applyEdgeChanges, applyNodeChanges,
    type Node, type Edge, type Connection, type NodeChange, type EdgeChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { dataApi } from '../services/api';
import {
    Plus, Search, LayoutGrid, List, Play, Save,
    Trash2, ArrowRight, Loader2, Database, Layers, Terminal, ArrowLeft,
    Bookmark, ChevronRight, Filter, ArrowUpDown, Clock, Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
    Dialog, DialogContent, DialogDescription,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// Sub-components
import { NODE_TYPES, STATUS_CONFIG, type NodeStepMap } from './pipeline/PipelineNodes';
import { NodeSidePanel } from './pipeline/NodeSidePanel';
import { OperationDialog } from './pipeline/OperationDialog';
import { RunPipelineDialog } from './pipeline/RunPipelineDialog';

// ─── Constants ────────────────────────────────────────────────────────────────
const initialStructure = { nodes: [], edges: [], steps: [], result_nodes: [], is_template: false };

// nodeTypes must be defined OUTSIDE the component to prevent ReactFlow warning #002
const nodeTypes = NODE_TYPES;

const Pipelines = () => {
    // ── List view state ──────────────────────────────────────────────────────
    const [activePipeline, setActivePipeline] = useState<any | null>(null);
    const [pipelines, setPipelines] = useState<any[]>([]);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createStep, setCreateStep] = useState<'resource' | 'metadata'>('resource');
    const [selectedDatasetIds, setSelectedDatasetIds] = useState<string[]>([]);
    const [newPipeline, setNewPipeline] = useState({ name: '', description: '' });
    const [createLoading, setCreateLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

    // ── Designer state ───────────────────────────────────────────────────────
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [nodeSteps, setNodeSteps] = useState<NodeStepMap>({}); // { nodeId: StepDef[] }
    const [resultNodeIds, setResultNodeIds] = useState<string[]>([]);
    const [isTemplate, setIsTemplate] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState<Date | null>(null);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const saveTimeoutRef = useRef<any>(null);
    const initialLoadRef = useRef(true);

    // ── Side panel state ─────────────────────────────────────────────────────
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [panelPreview, setPanelPreview] = useState<any>(null);
    const [panelPreviewLoading, setPanelPreviewLoading] = useState(false);
    const [operations, setOperations] = useState<Record<string, any>>({});

    // ── Operation dialog state ───────────────────────────────────────────────
    const [activeOp, setActiveOp] = useState<{ key: string; def: any } | null>(null);
    const [opDialogSourceNodeId, setOpDialogSourceNodeId] = useState<string | null>(null);

    // ── Run pipeline state ───────────────────────────────────────────────────
    const [runDialogOpen, setRunDialogOpen] = useState(false);
    const [runLoading, setRunLoading] = useState(false);
    const [runResult, setRunResult] = useState<any>(null);

    // ─────────────────────────────────────────────────────────────────────────
    const fetchData = async () => {
        setLoading(true);
        try {
            const [pRes, dRes] = await Promise.all([dataApi.getPipelines(), dataApi.getDatasets()]);
            setPipelines(pRes.data);
            setDatasets(dRes.data);
        } catch { toast.error('Failed to load pipelines'); }
        finally { setLoading(false); }
    };

    const fetchOperations = async () => {
        try {
            const res = await dataApi.getOperations();
            setOperations(res.data);
        } catch { /* ops will be empty */ }
    };

    useEffect(() => {
        fetchData();
        fetchOperations();
    }, []);

    const filteredPipelines = useMemo(() => {
        let result = pipelines.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
            return matchesSearch && matchesStatus;
        });

        return result.sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name);
            const dateA = new Date(a.updated_at || a.created_at).getTime();
            const dateB = new Date(b.updated_at || b.created_at).getTime();
            return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
        });
    }, [pipelines, searchQuery, filterStatus, sortBy]);

    // Stats
    const stats = useMemo(() => {
        return {
            total: pipelines.length,
            running: pipelines.filter(p => p.status === 'running').length,
            totalNodes: pipelines.reduce((acc, p) => acc + (p.structure?.nodes?.length || 0), 0),
            sourceDatasets: new Set(pipelines.map(p => p.dataset_id)).size
        };
    }, [pipelines]);

    // ── Creation ─────────────────────────────────────────────────────────────
    const toggleDataset = (id: string) =>
        setSelectedDatasetIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

    const handleCreate = async () => {
        if (!newPipeline.name || selectedDatasetIds.length === 0) return toast.error('Name and dataset required');
        setCreateLoading(true);
        try {
            const primaryId = selectedDatasetIds[0];
            const primaryDs = datasets.find(d => d.id === primaryId);
            const sourceNode: Node = {
                id: `source-${primaryId}`,
                type: 'sourceNode',
                position: { x: 200, y: 80 },
                data: { label: primaryDs?.name || 'Source', node_type: 'source', dataset_id: primaryId, onNodeClick: () => { } }
            };
            const extraNodes: Node[] = selectedDatasetIds.slice(1).map((dsId, i) => {
                const ds = datasets.find(d => d.id === dsId);
                return {
                    id: `source-${dsId}`,
                    type: 'sourceNode',
                    position: { x: 200 + (i + 1) * 250, y: 80 },
                    data: { label: ds?.name || 'Source', node_type: 'source', dataset_id: dsId, onNodeClick: () => { } }
                };
            });
            const structure = { ...initialStructure, nodes: [sourceNode, ...extraNodes], edges: [] };
            const res = await dataApi.createPipeline({
                name: newPipeline.name,
                description: newPipeline.description,
                dataset_id: primaryId,
                structure,
            });
            toast.success('Pipeline created');
            setIsCreateOpen(false);
            setSelectedDatasetIds([]);
            setNewPipeline({ name: '', description: '' });
            setCreateStep('resource');
            await fetchData();
            openDesigner(res.data);
        } catch { toast.error('Failed to create pipeline'); }
        finally { setCreateLoading(false); }
    };

    // ── Designer ─────────────────────────────────────────────────────────────
    const openDesigner = (pipeline: any) => {
        setActivePipeline(pipeline);
        const s = pipeline.structure || initialStructure;
        const injectedNodes = (s.nodes || []).map((n: Node) => ({
            ...n,
            data: { ...n.data, onNodeClick: () => handleNodeClick(n.id) }
        }));
        setNodes(injectedNodes);
        setEdges(s.edges || []);
        // Build nodeSteps from structure.steps (array per node)
        const nsMap: NodeStepMap = {};
        for (const entry of (s.steps || [])) {
            if (entry.node_id) nsMap[entry.node_id] = entry.steps || [];
        }
        setNodeSteps(nsMap);
        setResultNodeIds(s.result_nodes || []);
        setIsTemplate(s.is_template || false);
        setSelectedNodeId(null);
        setPanelPreview(null);
    };

    const onNodesChange = useCallback((changes: NodeChange[]) => setNodes(nds => applyNodeChanges(changes, nds)), []);
    const onEdgesChange = useCallback((changes: EdgeChange[]) => setEdges(eds => applyEdgeChanges(changes, eds)), []);
    const onConnect = useCallback((params: Connection) => setEdges(eds => addEdge(params, eds)), []);

    // ── Node click → load panel preview ──────────────────────────────────────
    const handleNodeClick = async (nodeId: string) => {
        setSelectedNodeId(nodeId);
        setPanelPreview(null);
        setPanelPreviewLoading(true);

        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;

        // Determine dataset + accumulated steps up to this node
        const { datasetId, accSteps } = resolveNodeChain(nodeId);
        if (!datasetId || !activePipeline) { setPanelPreviewLoading(false); return; }

        try {
            const res = await dataApi.previewStep(activePipeline.id, datasetId, accSteps);
            setPanelPreview(res.data);
        } catch { toast.error('Failed to load node preview'); }
        finally { setPanelPreviewLoading(false); }
    };

    /** Walk the edge graph backwards to collect: source dataset id + ordered steps */
    const resolveNodeChain = useCallback((nodeId: string): { datasetId: string | null; accSteps: any[] } => {
        const visited = new Set<string>();
        const walk = (id: string): { datasetId: string | null; accSteps: any[] } => {
            if (visited.has(id)) return { datasetId: null, accSteps: [] };
            visited.add(id);
            const n = nodes.find(x => x.id === id);
            if (!n) return { datasetId: null, accSteps: [] };
            if (n.data.node_type === 'source') {
                return { datasetId: n.data.dataset_id || null, accSteps: [] };
            }
            const parentEdge = edges.find(e => e.target === id);
            if (!parentEdge) return { datasetId: null, accSteps: [] };
            const parent = walk(parentEdge.source);
            const mySteps = nodeSteps[id] || [];
            return { datasetId: parent.datasetId, accSteps: [...parent.accSteps, ...mySteps] };
        };
        return walk(nodeId);
    }, [nodes, edges, nodeSteps]);

    // ── Operation selected from panel → open dialog ───────────────────────────
    const handleOperationSelect = (opKey: string, opDef: any) => {
        setActiveOp({ key: opKey, def: opDef });
        setOpDialogSourceNodeId(selectedNodeId);
    };

    // ── Branch to new node ────────────────────────────────────────────────────
    const handleBranch = (nodeId: string) => {
        const parentNode = nodes.find(n => n.id === nodeId);
        if (!parentNode) return;

        const newNodeId = `transform-${Date.now()}`;
        const newNode: Node = {
            id: newNodeId,
            type: 'transformNode',
            position: { x: parentNode.position.x + 250, y: parentNode.position.y },
            data: {
                label: 'New Branch',
                node_type: 'transform',
                onNodeClick: () => handleNodeClick(newNodeId),
            }
        };
        const newEdge: Edge = {
            id: `e-${nodeId}-${newNodeId}`,
            source: nodeId,
            target: newNodeId,
            animated: true,
            style: { stroke: '#18181b', strokeWidth: 2 }
        };
        setNodes(prev => [...prev, newNode]);
        setEdges(prev => [...prev, newEdge]);
        setSelectedNodeId(newNodeId);
        toast.success('Branched to new node');
    };

    // ── Confirm operation → add step to node ──────────────────────────────────
    const handleOpConfirm = (opKey: string, params: Record<string, any>) => {
        if (!opDialogSourceNodeId) return;
        const targetNodeId = opDialogSourceNodeId;
        const node = nodes.find(n => n.id === targetNodeId);
        if (!node) return;

        if (node.data.node_type === 'source') {
            // If dragging from source, create first transform node
            const newNodeId = `transform-${Date.now()}`;
            const newNode: Node = {
                id: newNodeId,
                type: 'transformNode',
                position: { x: node.position.x, y: node.position.y + 160 },
                data: {
                    label: operations[opKey]?.label || opKey,
                    node_type: 'transform',
                    op_type: opKey,
                    onNodeClick: () => handleNodeClick(newNodeId),
                }
            };
            const newEdge: Edge = {
                id: `e-${targetNodeId}-${newNodeId}`,
                source: targetNodeId,
                target: newNodeId,
                animated: true,
                style: { stroke: '#18181b', strokeWidth: 2 }
            };
            setNodes(prev => [...prev, newNode]);
            setEdges(prev => [...prev, newEdge]);
            setNodeSteps(prev => ({ ...prev, [newNodeId]: [{ type: opKey, params }] }));
            // Add step count to node data
            setNodes(nds => nds.map(n => n.id === newNodeId ? { ...n, data: { ...n.data, step_count: 1 } } : n));
            setSelectedNodeId(newNodeId);
            handleNodeClick(newNodeId);
        } else {
            // Add step to existing transform node
            setNodeSteps(prev => {
                const newSteps = [...(prev[targetNodeId] || []), { type: opKey, params }];
                // Update node data with new step count
                setNodes(nds => nds.map(n => {
                    if (n.id !== targetNodeId) return n;
                    return {
                        ...n,
                        data: {
                            ...n.data,
                            step_count: newSteps.length,
                            label: n.data.label === 'New Branch' ? (operations[opKey]?.label || opKey) : n.data.label
                        }
                    };
                }));
                return { ...prev, [targetNodeId]: newSteps };
            });
            // Refresh preview
            handleNodeClick(targetNodeId);
        }
        setActiveOp(null);
        setOpDialogSourceNodeId(null);
        toast.success(`"${operations[opKey]?.label}" step added`);
    };

    // ── Mark node as Result ───────────────────────────────────────────────────
    const toggleResultNode = (nodeId: string) => {
        setResultNodeIds((prev: string[]) => prev.includes(nodeId) ? prev.filter((x: string) => x !== nodeId) : [...prev, nodeId]);
        setNodes((prev: Node[]) => prev.map((n: Node) => {
            if (n.id !== nodeId) return n;
            const willBeResult = !resultNodeIds.includes(nodeId);
            return {
                ...n,
                type: willBeResult ? 'resultNode' : 'transformNode',
                data: { ...n.data, node_type: willBeResult ? 'result' : 'transform' }
            };
        }));
        toast.success(resultNodeIds.includes(nodeId) ? 'Removed from results' : 'Marked as result node');
    };

    // ── Update node data (label, metadata, etc.) ─────────────────────────────
    const updateNode = (nodeId: string, updates: Partial<Node['data']>) => {
        setNodes(nds => nds.map(n => {
            if (n.id !== nodeId) return n;
            return {
                ...n,
                data: { ...n.data, ...updates }
            };
        }));
    };

    // ── Delete selected node ──────────────────────────────────────────────────
    const deleteNode = (nodeId: string) => {
        setNodes(prev => prev.filter(n => n.id !== nodeId));
        setEdges(prev => prev.filter(e => e.source !== nodeId && e.target !== nodeId));
        setNodeSteps(prev => { const copy = { ...prev }; delete copy[nodeId]; return copy; });
        setResultNodeIds(prev => prev.filter(x => x !== nodeId));
        setSelectedNodeId(null);
    };

    // ── Add extra dataset source ──────────────────────────────────────────────
    const addDatasetSource = (dsId: string) => {
        const ds = datasets.find(d => d.id === dsId);
        const newId = `source-${dsId}-${Date.now()}`;
        const newNode: Node = {
            id: newId,
            type: 'sourceNode',
            position: { x: nodes.length * 250, y: 80 },
            data: { label: ds?.name || 'Source', node_type: 'source', dataset_id: dsId, onNodeClick: () => handleNodeClick(newId) }
        };
        setNodes((prev: Node[]) => [...prev, newNode]);
    };

    // ── Save pipeline ─────────────────────────────────────────────────────────
    const handleSave = async (isAutosave = false) => {
        if (!activePipeline) return;
        if (!isAutosave) setIsSaving(true);
        try {
            const structure = {
                nodes,
                edges,
                steps: Object.entries(nodeSteps).map(([node_id, steps]) => ({ node_id, steps })),
                result_nodes: resultNodeIds,
                is_template: isTemplate,
            };
            await dataApi.updatePipeline(activePipeline.id, { structure });
            if (!isAutosave) toast.success('Pipeline saved');
            setLastSaved(new Date());
            setHasUnsavedChanges(false);
        } catch {
            if (!isAutosave) toast.error('Save failed');
        }
        finally { if (!isAutosave) setIsSaving(false); }
    };

    // ── Autosave effect ──────────────────────────────────────────────────────
    useEffect(() => {
        if (!activePipeline) return;

        // Skip the very first run (initial load)
        if (initialLoadRef.current) {
            initialLoadRef.current = false;
            return;
        }

        setHasUnsavedChanges(true);

        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

        saveTimeoutRef.current = setTimeout(() => {
            handleSave(true); // pass true to indicate it's an autosave
        }, 3000);

        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        };
    }, [nodes, edges, nodeSteps, resultNodeIds, isTemplate, activePipeline, handleSave]);

    // ── Run pipeline ──────────────────────────────────────────────────────────
    const handleRun = async () => {
        if (!activePipeline) return;
        // First save
        await handleSave();
        setRunLoading(true);
        setRunResult(null);
        try {
            const res = await dataApi.runPipeline(activePipeline.id);
            setRunResult(res.data);
            await fetchData();
        } catch (e: any) {
            setRunResult({ status: 'error', saved_files: [], errors: [{ node_id: 'pipeline', error: e.response?.data?.detail || 'Unknown error' }] });
        } finally { setRunLoading(false); }
    };

    // ── Computed: selected node info ──────────────────────────────────────────
    const selectedNode = nodes.find(n => n.id === selectedNodeId);
    const selectedNodeColumns = panelPreview?.columns || [];

    // ─────────────────────────────────────────────────────────────────────────
    // RENDER: Designer view
    // ─────────────────────────────────────────────────────────────────────────
    if (activePipeline) {
        return createPortal(
            <div className="fixed inset-0 bg-[#F9FAFB] flex flex-col" style={{ zIndex: 60 }}>
                {/* Designer Toolbar - Aligned with Platform Header Style */}
                <div className="flex items-center justify-between px-8 bg-white border-b border-zinc-200 h-16 z-20 shadow-sm backdrop-blur-md bg-white/90">
                    <div className="flex items-center gap-6">
                        <Button variant="ghost" size="sm" onClick={() => { setActivePipeline(null); fetchData(); }} className="text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 font-bold px-3">
                            <ArrowLeft size={16} className="mr-2" /> Back
                        </Button>
                        <div className="w-px h-6 bg-zinc-200" />
                        <div className="flex flex-col">
                            <h1 className="text-base font-black tracking-tight text-zinc-900 leading-none">{activePipeline.name}</h1>
                            <div className="flex items-center gap-2 mt-1.5">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-zinc-100 text-zinc-500 border border-zinc-200 tracking-wider uppercase">
                                    {activePipeline.description || 'Interactive Designer'}
                                </span>
                                {hasUnsavedChanges ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-50 text-amber-600 border border-amber-100 tracking-wider uppercase animate-pulse">
                                        <div className="h-1 w-1 rounded-full bg-amber-500 mr-1" />
                                        Unsaved Changes
                                    </span>
                                ) : lastSaved && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-50 text-emerald-600 border border-emerald-100 tracking-wider uppercase">
                                        <div className="h-1 w-1 rounded-full bg-emerald-500 mr-1" />
                                        Autosaved {lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={() => { setRunResult(null); setRunDialogOpen(true); }}
                            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-black px-6 h-10 shadow-lg transition-all hover:translate-y-[-1px] active:translate-y-[0px]"
                        >
                            <Play size={14} className="mr-2 fill-current" /> RUN PIPELINE
                        </Button>

                        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl border border-zinc-200">
                            <Button variant="ghost" size="sm" onClick={() => handleSave()} disabled={isSaving} className="text-zinc-600 hover:text-zinc-900 hover:bg-white hover:shadow-sm rounded-lg text-[11px] font-black uppercase tracking-wider h-8 px-3">
                                {isSaving ? <Loader2 size={12} className="animate-spin mr-2" /> : <Save size={12} className="mr-2" />} Save
                            </Button>

                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-zinc-600 hover:text-zinc-900 hover:bg-white hover:shadow-sm rounded-lg text-[11px] font-black uppercase tracking-wider h-8 px-3">
                                        <Plus size={12} className="mr-2" /> Add Data
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-sm bg-white rounded-2xl border-none shadow-2xl">
                                    <DialogHeader>
                                        <DialogTitle>Add Source Dataset</DialogTitle>
                                        <DialogDescription>Select a dataset to use as a source for this pipeline.</DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-2 p-4 text-zinc-900">
                                        {datasets.map(d => (
                                            <button key={d.id} onClick={() => { addDatasetSource(d.id); toast.success(`${d.name} added`); }}
                                                className="w-full text-left p-3 rounded-xl border border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 transition-all flex items-center justify-between group">
                                                <div>
                                                    <p className="text-sm font-bold text-zinc-900">{d.name}</p>
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-0.5">{d.source_type}</p>
                                                </div>
                                                <ChevronRight size={14} className="text-zinc-300 group-hover:text-zinc-900" />
                                            </button>
                                        ))}
                                    </div>
                                </DialogContent>
                            </Dialog>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsTemplate(t => !t)}
                                className={cn('text-zinc-600 hover:text-zinc-900 hover:bg-white hover:shadow-sm rounded-lg text-[11px] font-black uppercase tracking-wider h-8 px-3', isTemplate && 'bg-zinc-900 text-white hover:bg-zinc-800')}
                            >
                                <Bookmark size={12} className="mr-2" /> {isTemplate ? 'Template ✓' : 'Template'}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Canvas + Side Panel */}
                <div className="flex-1 relative overflow-hidden">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        nodeTypes={nodeTypes}
                        fitView
                        className="bg-[#F9FAFB]/50"
                    >
                        <Background
                            variant={BackgroundVariant.Dots}
                            gap={24}
                            size={1.5}
                            color="#e2e8f0"
                            style={{ opacity: 0.8 }}
                        />
                        <Controls className="!bg-white !border-zinc-200 !rounded-2xl !shadow-2xl !p-1" />
                        <MiniMap
                            className="!bg-white !border-zinc-200 !rounded-3xl !shadow-2xl !m-4"
                            maskColor="rgb(255,255,255,0.8)"
                            nodeStrokeWidth={3}
                            nodeBorderRadius={16}
                            nodeColor={(n) => {
                                if (n.data?.node_type === 'source') return '#18181b';
                                if (n.data?.node_type === 'result' || resultNodeIds.includes(n.id)) return '#10b981';
                                return '#e4e4e7';
                            }}
                        />
                    </ReactFlow>

                    {/* Node Side Panel */}
                    <NodeSidePanel
                        nodeId={selectedNodeId}
                        nodeLabel={selectedNode?.data.label || ''}
                        nodeType={selectedNode?.data.node_type || 'transform'}
                        nodeSteps={selectedNodeId ? (nodeSteps[selectedNodeId] || []) : []}
                        nodeMetadata={selectedNode?.data.resource_metadata || {}}
                        isResult={selectedNodeId ? resultNodeIds.includes(selectedNodeId) : false}
                        previewData={panelPreview}
                        previewLoading={panelPreviewLoading}
                        operations={operations}
                        onClose={() => setSelectedNodeId(null)}
                        onOperationSelect={handleOperationSelect}
                        onToggleResult={() => selectedNodeId && toggleResultNode(selectedNodeId)}
                        onDelete={() => selectedNodeId && deleteNode(selectedNodeId)}
                        onBranch={() => selectedNodeId && handleBranch(selectedNodeId)}
                        onUpdate={(updates: any) => selectedNodeId && updateNode(selectedNodeId, updates)}
                        onRemoveStep={(idx: number) => {
                            if (!selectedNodeId) return;
                            setNodeSteps(prev => {
                                const newSteps = (prev[selectedNodeId] || []).filter((_, i) => i !== idx);
                                setNodes(nds => nds.map(n => n.id === selectedNodeId ? { ...n, data: { ...n.data, step_count: newSteps.length } } : n));
                                return { ...prev, [selectedNodeId]: newSteps };
                            });
                            handleNodeClick(selectedNodeId);
                        }}
                    />
                </div>

                {/* Operation Dialog */}
                <OperationDialog
                    open={!!activeOp}
                    pipelineId={activePipeline.id}
                    sourceDatasetId={opDialogSourceNodeId ? (resolveNodeChain(opDialogSourceNodeId).datasetId || '') : ''}
                    sourceNodeSteps={opDialogSourceNodeId ? resolveNodeChain(opDialogSourceNodeId).accSteps : []}
                    operation={activeOp}
                    availableColumns={selectedNodeColumns}
                    allDatasets={datasets}
                    onConfirm={handleOpConfirm}
                    onClose={() => { setActiveOp(null); setOpDialogSourceNodeId(null); }}
                />

                {/* Run Dialog */}
                <RunPipelineDialog
                    open={runDialogOpen}
                    running={runLoading}
                    result={runResult}
                    resultNodeCount={resultNodeIds.length}
                    onClose={() => setRunDialogOpen(false)}
                    onRun={handleRun}
                />
            </div>,
            document.body
        );
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RENDER: List view (dashboard)
    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="relative min-h-screen -m-8 p-8 overflow-hidden bg-[#F9FAFB]">
            <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
                style={{ backgroundImage: `linear-gradient(#000 1px,transparent 1px),linear-gradient(90deg,#000 1px,transparent 1px)`, backgroundSize: '40px 40px' }} />

            <div className="relative z-10 space-y-10 animate-in fade-in duration-500">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-500 border border-zinc-200 tracking-wider uppercase">
                            DATA PROCESSING
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Pipelines</h1>
                        <p className="text-zinc-500 text-sm font-medium">Design and automate your data cleaning workflows.</p>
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
                                    {createStep === 'resource' ? 'Choose datasets to connect.' : 'Name this pipeline.'}
                                </DialogDescription>
                            </DialogHeader>
                            {createStep === 'resource' ? (
                                <div className="flex flex-col h-[400px]">
                                    <div className="px-8 flex-1 overflow-y-auto pt-2 pb-8">
                                        <div className="grid grid-cols-2 gap-3">
                                            {datasets.length === 0 ? (
                                                <div className="col-span-2 py-20 text-center border-2 border-dashed border-zinc-100 rounded-3xl">
                                                    <Database className="h-8 w-8 text-zinc-200 mx-auto mb-3" />
                                                    <p className="text-zinc-400 text-sm font-bold">No datasets found</p>
                                                </div>
                                            ) : datasets.map(ds => (
                                                <div key={ds.id} onClick={() => toggleDataset(ds.id)}
                                                    className={cn('p-4 rounded-2xl cursor-pointer transition-all border-2 flex flex-col gap-3',
                                                        selectedDatasetIds.includes(ds.id) ? 'bg-zinc-900 border-zinc-900' : 'bg-white border-zinc-100 hover:border-zinc-200')}>
                                                    <p className="text-sm font-bold truncate" suppressHydrationWarning={true}>{ds.name}</p>
                                                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{ds.source_type}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="p-8 border-t border-zinc-100 flex items-center justify-between bg-zinc-50/30">
                                        <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">{selectedDatasetIds.length} Selection(s)</p>
                                        <Button disabled={selectedDatasetIds.length === 0} onClick={() => setCreateStep('metadata')}
                                            className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-10 px-6 font-bold">
                                            Continue <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    <div className="p-8 space-y-5">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Pipeline Name</Label>
                                            <Input autoFocus placeholder="e.g., Q1 Sales Consolidation"
                                                value={newPipeline.name} onChange={e => setNewPipeline({ ...newPipeline, name: e.target.value })}
                                                className="h-12 bg-zinc-50 border-zinc-200 rounded-xl" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-bold text-zinc-500">Description</Label>
                                            <Input placeholder="Brief description..."
                                                value={newPipeline.description} onChange={e => setNewPipeline({ ...newPipeline, description: e.target.value })}
                                                className="h-12 bg-zinc-50 border-zinc-200 rounded-xl" />
                                        </div>
                                    </div>
                                    <div className="p-8 border-t border-zinc-100 flex items-center gap-3 bg-zinc-50/30">
                                        <Button variant="ghost" onClick={() => setCreateStep('resource')} className="h-10 px-6 font-bold rounded-xl">Back</Button>
                                        <Button onClick={handleCreate} disabled={createLoading}
                                            className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-12 font-black shadow-xl">
                                            {createLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Terminal className="h-4 w-4 mr-2" />}
                                            Initialize Pipeline
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Total Pipelines</p>
                        <h3 className="text-3xl font-black text-zinc-900">{stats.total}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Active Runs</p>
                        <h3 className="text-3xl font-black text-zinc-900">{stats.running}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Logic Nodes</p>
                        <h3 className="text-3xl font-black text-zinc-900">{stats.totalNodes}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm space-y-2 text-indigo-600">
                        <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Source Datasets</p>
                        <h3 className="text-3xl font-black">{stats.sourceDatasets}</h3>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <Input placeholder="Search pipelines..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                            className="pl-10 h-10 bg-white border-zinc-200 rounded-lg" />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-zinc-200 shadow-sm">
                            <div className="flex items-center px-3 py-1 gap-2 border-r border-zinc-100">
                                <Filter size={12} className="text-zinc-400" />
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="text-xs font-bold bg-transparent border-none focus:ring-0 p-0 text-zinc-600 outline-none cursor-pointer"
                                >
                                    <option value="all">All Status</option>
                                    <option value="draft">Draft</option>
                                    <option value="running">Running</option>
                                    <option value="completed">Completed</option>
                                    <option value="error">Error</option>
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
                            <Button variant="ghost" size="sm" onClick={() => setViewMode('grid')}
                                className={cn('rounded-lg px-3 h-8', viewMode === 'grid' ? 'bg-zinc-100 text-zinc-900 font-bold' : 'text-zinc-400')}>
                                <LayoutGrid className="h-4 w-4 mr-2" /> Grid
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setViewMode('table')}
                                className={cn('rounded-lg px-3 h-8', viewMode === 'table' ? 'bg-zinc-100 text-zinc-900 font-bold' : 'text-zinc-400')}>
                                <List className="h-4 w-4 mr-2" /> Table
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="py-20 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-200" /></div>
                ) : filteredPipelines.length === 0 ? (
                    <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-zinc-200">
                        <Layers className="h-8 w-8 text-zinc-100 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-zinc-900">No pipelines found</h3>
                        <p className="text-zinc-400 mt-1 font-medium text-sm">Create your first pipeline to start transforming data.</p>
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                        {filteredPipelines.map(p => {
                            const status = STATUS_CONFIG[p.status || 'draft'];
                            const StatusIcon = status.icon;
                            return (
                                <Card key={p.id} className="group border-zinc-200 hover:border-zinc-300 hover:shadow-xl transition-all duration-300 cursor-pointer bg-white overflow-hidden flex flex-col"
                                    onClick={() => openDesigner(p)}>
                                    <CardHeader className="p-8 pb-4 space-y-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 bg-zinc-50 rounded-xl group-hover:bg-zinc-100 transition-colors">
                                                    <Layers className="h-5 w-5 text-zinc-400" />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-base text-zinc-900 group-hover:text-indigo-600 transition-colors leading-none">{p.name || 'Untitled'}</h3>
                                                    <div className="flex items-center gap-2 mt-2">
                                                        <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                                                            {p.id.substring(0, 8)}
                                                        </span>
                                                        <div className="h-1 w-1 rounded-full bg-zinc-300" />
                                                        <span className="text-[10px] font-bold text-zinc-500">
                                                            {p.dataset_id ? (datasets.find(d => d.id === p.dataset_id)?.name || 'Linked Source') : 'No Source'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1', status.color, status.text)}>
                                                <StatusIcon size={10} /> {status.label}
                                            </span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4 flex-1">
                                        <p className="text-zinc-500 text-xs font-medium line-clamp-2">{p.description || 'No description provided.'}</p>

                                        <div className="grid grid-cols-2 gap-4 pt-2">
                                            <div className="space-y-2">
                                                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Logic Stack</p>
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-700">
                                                        <Activity size={10} className="text-zinc-400" />
                                                        {p.structure?.nodes?.length || 0} Total Nodes
                                                    </div>
                                                    <div className="flex items-center gap-3 pl-4">
                                                        <span className="text-[9px] font-medium text-zinc-400">
                                                            {p.structure?.nodes?.filter((n: any) => n.type === 'source').length || 0} <span className="uppercase text-[8px] tracking-tighter">In</span>
                                                        </span>
                                                        <span className="text-[9px] font-medium text-zinc-400">
                                                            {p.structure?.nodes?.filter((n: any) => n.type === 'transform').length || 0} <span className="uppercase text-[8px] tracking-tighter">Ops</span>
                                                        </span>
                                                        <span className="text-[9px] font-medium text-zinc-400">
                                                            {p.structure?.nodes?.filter((n: any) => n.type === 'result').length || 0} <span className="uppercase text-[8px] tracking-tighter">Out</span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-[9px] font-black text-zinc-400 uppercase tracking-widest">Execution</p>
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-700 truncate">
                                                        <Database size={10} className="text-zinc-400" />
                                                        {datasets.find(d => d.id === p.dataset_id)?.source_id.split('.').pop()?.toUpperCase() || 'FILES'} Engine
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-500 ml-4">
                                                        <Clock size={10} className="text-zinc-400" />
                                                        Last {new Date(p.updated_at || p.created_at).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-zinc-50 flex justify-between text-[11px] items-center">
                                            <div className="flex items-center gap-1.5 text-zinc-400 font-semibold">
                                                <Clock size={10} />
                                                <span>Modified {new Date(p.updated_at || p.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                    <div className="px-6 py-4 bg-zinc-50/50 border-t border-zinc-100 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button variant="ghost" size="icon" onClick={e => { e.stopPropagation(); dataApi.deletePipeline(p.id).then(fetchData); }}
                                            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden pb-10">
                        <Table>
                            <TableHeader className="bg-zinc-50">
                                <TableRow className="hover:bg-transparent border-zinc-200">
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Name & ID</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Status</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Structure</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12">Primary Source</TableHead>
                                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-zinc-500 h-12 text-right">Last Modified</TableHead>
                                    <TableHead className="w-[100px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPipelines.map(p => {
                                    const status = STATUS_CONFIG[p.status || 'draft'];
                                    const StatusIcon = status.icon;
                                    return (
                                        <TableRow key={p.id} className="group cursor-pointer hover:bg-zinc-50/50 border-zinc-100" onClick={() => openDesigner(p)}>
                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center">
                                                        <Layers className="h-4 w-4 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-zinc-900">{p.name}</p>
                                                        <p className="text-[10px] text-zinc-400 font-mono">{p.id.substring(0, 8)}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className={cn('px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1', status.color, status.text)}>
                                                    <StatusIcon size={10} /> {status.label}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">ReactFlow Nodes</span>
                                                    <span className="text-xs font-bold text-zinc-700 mt-0.5 flex items-center gap-1.5">
                                                        <Activity size={10} className="text-zinc-400" />
                                                        {p.structure?.nodes?.length || 0} Total
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Source Entity</span>
                                                    <span className="text-xs font-bold text-zinc-700 mt-0.5 flex items-center gap-1.5 truncate max-w-[150px]">
                                                        <Database size={10} className="text-zinc-400" />
                                                        {datasets.find(d => d.id === p.dataset_id)?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-1.5 text-xs font-bold text-zinc-700">
                                                    <Clock size={10} className="text-zinc-400" />
                                                    {new Date(p.updated_at || p.created_at).toLocaleDateString()}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity gap-1">
                                                    <Button variant="ghost" size="icon" onClick={e => { e.stopPropagation(); dataApi.deletePipeline(p.id).then(fetchData); }}
                                                        className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600">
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

export default Pipelines;
