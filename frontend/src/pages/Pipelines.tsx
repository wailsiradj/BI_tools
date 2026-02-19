import React, { useState, useCallback, useEffect } from 'react';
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
    Play, Save, Plus, Database,
    ArrowRight, Loader2, Settings,
    Filter, Scissors, Type, Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const initialNodes: Node[] = [
    {
        id: '1',
        type: 'input',
        data: { label: 'Source Dataset' },
        position: { x: 50, y: 50 },
        style: { background: '#18181b', color: '#fff', borderRadius: '12px', padding: '10px', fontSize: '12px', fontWeight: 'bold' }
    },
];

const Pipelines = () => {
    const [nodes, setNodes] = useState<Node[]>(initialNodes);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [selectedDataset, setSelectedDataset] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isExecuting, setIsExecuting] = useState(false);
    const [pipelineName, setPipelineName] = useState('New Cleanup Pipeline');

    useEffect(() => {
        fetchDatasets();
    }, []);

    const fetchDatasets = async () => {
        try {
            const res = await dataApi.getDatasets();
            setDatasets(res.data);
        } catch (error) {
            console.error("Failed to fetch datasets");
        }
    };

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

    const addTransformationNode = (type: string) => {
        const newNode: Node = {
            id: (nodes.length + 1).toString(),
            data: { label: `${type.replace('_', ' ').toUpperCase()}` },
            position: { x: 250, y: 50 + (nodes.length * 60) },
            style: {
                background: '#fff',
                border: '2px solid #e4e4e7',
                borderRadius: '12px',
                padding: '10px',
                fontSize: '11px',
                fontWeight: 'bold',
                color: '#27272a'
            }
        };
        setNodes((nds) => nds.concat(newNode));
    };

    const handleSavePipeline = async () => {
        if (!selectedDataset) return toast.error("Please select a target dataset");
        setIsSaving(true);
        try {
            await dataApi.createPipeline({
                name: pipelineName,
                dataset_id: selectedDataset,
                structure: { nodes, edges, steps: [] } // Steps will be derived from edges
            });
            toast.success("Pipeline saved successfully");
        } catch (error) {
            toast.error("Failed to save pipeline");
        } finally {
            setIsSaving(false);
        }
    };

    const handleExecute = async () => {
        // Implementation logic for execution trigger
        toast.info("Execution engine triggered. Processing data...");
    };

    return (
        <div className="h-[calc(100vh-120px)] flex flex-col space-y-6 animate-in fade-in duration-500">
            {/* Control Bar */}
            <div className="flex items-center justify-between bg-white p-4 rounded-3xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                        <input
                            value={pipelineName}
                            onChange={(e) => setPipelineName(e.target.value)}
                            className="text-lg font-black text-zinc-900 bg-transparent border-none focus:ring-0 p-0"
                        />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Pipeline Designer</span>
                    </div>
                    <div className="h-8 w-px bg-zinc-100" />
                    <div className="flex items-center gap-3">
                        <Label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Dataset</Label>
                        <select
                            className="bg-zinc-50 border-none rounded-xl text-xs font-bold py-1.5 px-3 focus:ring-0 cursor-pointer"
                            value={selectedDataset}
                            onChange={(e) => setSelectedDataset(e.target.value)}
                        >
                            <option value="">Select Target...</option>
                            {datasets.map(ds => (
                                <option key={ds.id} value={ds.id}>{ds.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={handleSavePipeline}
                        disabled={isSaving}
                        className="rounded-xl border-zinc-200 font-bold"
                    >
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        Save Flow
                    </Button>
                    <Button
                        onClick={handleExecute}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl px-6 font-bold shadow-lg shadow-zinc-900/20"
                    >
                        <Play className="h-4 w-4 mr-2 fill-current" />
                        Run Pipeline
                    </Button>
                </div>
            </div>

            <div className="flex-1 flex gap-6 overflow-hidden">
                {/* Node Toolbar */}
                <div className="w-64 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                    <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest px-2">Transformations</h3>
                    <div className="grid gap-2">
                        {[
                            { id: 'rename_column', label: 'Rename Column', icon: <Type className="h-4 w-4" /> },
                            { id: 'filter_rows', label: 'Filter Rows', icon: <Filter className="h-4 w-4" /> },
                            { id: 'remove_nulls', label: 'Remove Nulls', icon: <Scissors className="h-4 w-4" /> },
                            { id: 'group_by', label: 'Group By', icon: <Database className="h-4 w-4" /> },
                        ].map(tool => (
                            <Button
                                key={tool.id}
                                variant="outline"
                                onClick={() => addTransformationNode(tool.id)}
                                className="justify-start h-12 rounded-2xl border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 transition-all font-bold group"
                            >
                                <span className="p-2 bg-zinc-50 rounded-lg mr-3 group-hover:bg-white transition-colors">
                                    {tool.icon}
                                </span>
                                {tool.label}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Canvas */}
                <div className="flex-1 bg-zinc-50 rounded-3xl border border-zinc-200 overflow-hidden relative group">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        fitView
                    >
                        <Background color="#ccc" gap={20} />
                        <Controls />
                        <MiniMap
                            nodeStrokeColor={(n) => {
                                if (n.type === 'input') return '#18181b';
                                return '#e4e4e7';
                            }}
                            nodeColor={(n) => {
                                if (n.type === 'input') return '#18181b';
                                return '#fff';
                            }}
                        />
                    </ReactFlow>
                </div>
            </div>
        </div>
    );
};

export default Pipelines;
