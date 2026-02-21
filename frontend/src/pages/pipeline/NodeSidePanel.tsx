import React, { useEffect, useState } from 'react';
import { X, Loader2, ChevronRight, Database, Target, Trash2, Edit2, Save, Plus, Tags, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { OP_CATEGORIES } from './PipelineNodes';

interface PreviewData {
    columns: string[];
    rows: Record<string, any>[];
    total_rows: number;
    dtypes: Record<string, string>;
}

interface Operation {
    label: string;
    category: string;
    description: string;
    params: any[];
}

interface NodeSidePanelProps {
    nodeId: string | null;
    nodeLabel: string;
    nodeType: 'source' | 'transform' | 'result';
    nodeSteps: any[];
    nodeMetadata: Record<string, any>;
    isResult: boolean;
    previewData: PreviewData | null;
    previewLoading: boolean;
    operations: Record<string, Operation>;
    onClose: () => void;
    onOperationSelect: (opKey: string, op: Operation) => void;
    onToggleResult: () => void;
    onDelete: () => void;
    onBranch: () => void;
    onUpdate: (updates: Partial<{ label: string; metadata: any }>) => void;
    onRemoveStep: (idx: number) => void;
}

export const NodeSidePanel: React.FC<NodeSidePanelProps> = ({
    nodeId, nodeLabel, nodeType, nodeSteps, nodeMetadata, isResult, previewData, previewLoading, operations,
    onClose, onOperationSelect, onToggleResult, onDelete, onBranch, onUpdate, onRemoveStep
}) => {
    const [activeTab, setActiveTab] = useState<'steps' | 'preview' | 'catalog' | 'metadata'>('preview');
    const [isEditingLabel, setIsEditingLabel] = useState(false);
    const [tempLabel, setTempLabel] = useState(nodeLabel);
    const [newMetaKey, setNewMetaKey] = useState('');
    const [newMetaValue, setNewMetaValue] = useState('');

    useEffect(() => {
        setTempLabel(nodeLabel);
        setIsEditingLabel(false);
    }, [nodeId, nodeLabel]);

    if (!nodeId) return null;

    return (
        <div className="absolute right-4 top-20 bottom-4 w-[420px] bg-white border border-zinc-200 shadow-2xl rounded-3xl flex flex-col z-50 animate-in slide-in-from-right duration-300 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100 bg-zinc-50/30">
                <div className="flex-1 mr-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                        {nodeType === 'source' ? 'Source Dataset' : nodeType === 'result' ? 'Result Node' : 'Transform Node'}
                    </p>
                    {isEditingLabel ? (
                        <div className="flex items-center gap-2 mt-1">
                            <Input
                                value={tempLabel}
                                onChange={e => setTempLabel(e.target.value)}
                                className="h-8 font-black text-lg bg-white"
                                autoFocus
                                onKeyDown={e => e.key === 'Enter' && (onUpdate({ label: tempLabel }), setIsEditingLabel(false))}
                            />
                            <Button size="sm" onClick={() => { onUpdate({ label: tempLabel }); setIsEditingLabel(false); }} className="h-8 w-8 rounded-lg bg-zinc-900">
                                <Save size={14} />
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 mt-0.5 group cursor-pointer" onClick={() => setIsEditingLabel(true)}>
                            <h3 className="text-lg font-black text-zinc-900 truncate max-w-[280px]">{nodeLabel}</h3>
                            <Edit2 size={12} className="text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    )}
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-lg shrink-0">
                    <X size={16} />
                </Button>
            </div>

            {/* Tabs - Platform Style */}
            <div className="flex px-4 pt-4 border-b border-zinc-100 gap-1 bg-zinc-50/10">
                {(['steps', 'preview', 'catalog', 'metadata'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            'flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all relative rounded-t-xl',
                            activeTab === tab
                                ? 'text-zinc-900 bg-white border-x border-t border-zinc-100 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]'
                                : 'text-zinc-400 hover:text-zinc-600'
                        )}
                    >
                        {tab === 'steps' ? `Steps (${nodeSteps.length})` : tab === 'preview' ? 'Preview' : tab === 'catalog' ? 'Add Step' : 'Metadata'}
                        {activeTab === tab && <div className="absolute -bottom-px left-0 right-0 h-px bg-white z-10" />}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
                {activeTab === 'steps' && (
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-1 gap-2">
                            <div className="grid grid-cols-2 gap-2">
                                <Button variant="outline" size="sm" onClick={onBranch} className="rounded-xl border-zinc-200 font-bold text-[11px] h-10 hover:bg-zinc-50 uppercase tracking-wider">
                                    <Database size={14} className="mr-2" /> Branch Out
                                </Button>
                                <Button variant="outline" size="sm" onClick={onToggleResult}
                                    className={cn('rounded-xl border-zinc-200 font-bold text-[11px] h-10 uppercase tracking-wider', isResult && 'bg-emerald-50 text-emerald-700 border-emerald-200')}>
                                    <Target size={14} className="mr-2" /> {isResult ? 'Marked Result' : 'Mark as Result'}
                                </Button>
                            </div>
                            <Button variant="ghost" size="sm" onClick={onDelete} className="w-full rounded-xl font-bold text-[11px] h-10 text-red-500 hover:bg-red-50 hover:text-red-700 uppercase tracking-wider">
                                <Trash2 size={14} className="mr-2" /> Delete Node
                            </Button>
                        </div>

                        <div className="h-px bg-zinc-100" />

                        {/* Step Stack */}
                        <div className="space-y-3">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Step Stack</p>
                            {nodeSteps.length === 0 ? (
                                <div className="py-10 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
                                    <p className="text-xs text-zinc-400 font-medium">No operations applied yet.</p>
                                    <Button variant="link" size="sm" onClick={() => setActiveTab('catalog')} className="text-zinc-900 text-[11px] font-bold">Open Catalog</Button>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {nodeSteps.map((step, idx) => {
                                        const op = operations[step.type];
                                        return (
                                            <div key={idx} className="flex items-center justify-between p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm group hover:border-zinc-300 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-8 h-8 rounded-xl bg-zinc-900 flex items-center justify-center text-[10px] font-black text-white shadow-lg">
                                                        {idx + 1}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-zinc-900 leading-none">{op?.label || step.type}</p>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-1.5">Transformation</p>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="icon" onClick={() => onRemoveStep(idx)} className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'preview' && (
                    <div className="p-4">
                        {previewLoading ? (
                            <div className="py-16 flex flex-col items-center gap-3 text-zinc-400">
                                <Loader2 size={24} className="animate-spin" />
                                <p className="text-xs font-medium">Loading preview...</p>
                            </div>
                        ) : previewData ? (
                            <>
                                <div className="flex items-center gap-4 mb-3">
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        {previewData.columns.length} columns
                                    </span>
                                    <span className="w-px h-4 bg-zinc-200" />
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        {previewData.total_rows.toLocaleString()} rows
                                    </span>
                                </div>
                                <div className="overflow-auto rounded-xl border border-zinc-200">
                                    <table className="w-full text-xs">
                                        <thead className="bg-zinc-50 sticky top-0">
                                            <tr>
                                                {previewData.columns.map(col => (
                                                    <th key={col} className="px-3 py-2 text-left font-black text-zinc-500 uppercase tracking-wider whitespace-nowrap border-r border-zinc-100 last:border-0">
                                                        <div>{col}</div>
                                                        <div className="text-[9px] font-normal text-zinc-300 normal-case">
                                                            {previewData.dtypes[col]}
                                                        </div>
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {previewData.rows.map((row, i) => (
                                                <tr key={i} className="border-t border-zinc-100 hover:bg-zinc-50">
                                                    {previewData.columns.map(col => (
                                                        <td key={col} className="px-3 py-1.5 text-zinc-700 whitespace-nowrap border-r border-zinc-50 last:border-0 max-w-[120px] truncate font-mono">
                                                            {row[col] == null ? <span className="text-zinc-200 italic">null</span> : String(row[col])}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        ) : (
                            <div className="py-16 text-center text-zinc-400">
                                <p className="text-xs font-medium">No preview available</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'catalog' && (
                    <div className="p-6 space-y-6">
                        {OP_CATEGORIES.map(category => {
                            const ops = Object.entries(operations).filter(([, op]) => op.category === category);
                            if (!ops.length) return null;
                            return (
                                <div key={category}>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">{category}</p>
                                    <div className="space-y-2">
                                        {ops.map(([key, op]) => (
                                            <button
                                                key={key}
                                                onClick={() => onOperationSelect(key, op)}
                                                className="w-full flex items-center justify-between p-4 rounded-2xl border border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 hover:shadow-md transition-all group text-left"
                                            >
                                                <div className="flex-1">
                                                    <p className="text-[13px] font-bold text-zinc-900 group-hover:text-black">{op.label}</p>
                                                    <p className="text-[10px] text-zinc-400 font-medium mt-1 leading-relaxed">{op.description}</p>
                                                </div>
                                                <ChevronRight size={14} className="text-zinc-300 group-hover:text-zinc-900 shrink-0 ml-4 transition-transform group-hover:translate-x-1" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {activeTab === 'metadata' && (
                    <div className="p-6 space-y-6">
                        <div className="space-y-2">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 flex items-center gap-2">
                                <Tags size={12} /> Node Metadata
                            </p>

                            {Object.entries(nodeMetadata).length === 0 ? (
                                <div className="py-12 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
                                    <Info className="h-8 w-8 text-zinc-200 mx-auto mb-3" />
                                    <p className="text-xs text-zinc-400 font-medium">No metadata attached to this node.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {Object.entries(nodeMetadata).map(([k, v]) => (
                                        <div key={k} className="flex items-center justify-between p-4 bg-white border border-zinc-100 rounded-2xl shadow-sm group">
                                            <div className="flex-1">
                                                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 leading-none mb-1.5">{k}</p>
                                                <p className="text-sm font-bold text-zinc-900">{String(v)}</p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => {
                                                    const updated = { ...nodeMetadata };
                                                    delete updated[k];
                                                    onUpdate({ metadata: updated });
                                                }}
                                            >
                                                <X size={14} />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="h-px bg-zinc-100" />

                        <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Add New Field</p>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 block mb-1.5">Key</label>
                                    <Input
                                        placeholder="e.g., owner, precision"
                                        value={newMetaKey}
                                        onChange={e => setNewMetaKey(e.target.value)}
                                        className="h-10 rounded-xl"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 block mb-1.5">Value</label>
                                    <Input
                                        placeholder="e.g., John Doe, high"
                                        value={newMetaValue}
                                        onChange={e => setNewMetaValue(e.target.value)}
                                        className="h-10 rounded-xl"
                                    />
                                </div>
                                <Button
                                    className="w-full h-11 bg-zinc-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest mt-2"
                                    disabled={!newMetaKey || !newMetaValue}
                                    onClick={() => {
                                        onUpdate({ metadata: { ...nodeMetadata, [newMetaKey]: newMetaValue } });
                                        setNewMetaKey('');
                                        setNewMetaValue('');
                                    }}
                                >
                                    <Plus size={16} className="mr-2" /> Add Metadata Field
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
