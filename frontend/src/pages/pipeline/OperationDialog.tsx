import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, Eye, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from '@/components/ui/dialog';
import { dataApi } from '@/services/api';

interface ParamDef {
    name: string;
    type: string; // 'column' | 'column_multi' | 'select' | 'string' | 'dataset'
    label: string;
    optional?: boolean;
    options?: string[];
}

interface Operation {
    label: string;
    category: string;
    description: string;
    params: ParamDef[];
}

interface OperationDialogProps {
    open: boolean;
    pipelineId: string;
    sourceDatasetId: string;
    sourceNodeSteps: any[];          // steps applied up to the source node (for chaining)
    operation: { key: string; def: Operation } | null;
    availableColumns: string[];
    allDatasets: any[];
    onConfirm: (opKey: string, params: Record<string, any>) => void;
    onClose: () => void;
}

export const OperationDialog: React.FC<OperationDialogProps> = ({
    open, pipelineId, sourceDatasetId, sourceNodeSteps, operation,
    availableColumns, allDatasets, onConfirm, onClose
}) => {
    const [params, setParams] = useState<Record<string, any>>({});
    const [preview, setPreview] = useState<any>(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewError, setPreviewError] = useState<string | null>(null);

    // Reset state when operation changes
    useEffect(() => {
        setParams({});
        setPreview(null);
        setPreviewError(null);
    }, [operation?.key]);

    const setParam = (name: string, value: any) => {
        setParams(prev => ({ ...prev, [name]: value }));
    };

    const fetchPreview = useCallback(async () => {
        if (!operation || !pipelineId || !sourceDatasetId) return;
        setPreviewLoading(true);
        setPreviewError(null);
        try {
            const step = { type: operation.key, params };
            const steps = [...sourceNodeSteps, step];
            const res = await dataApi.previewStep(pipelineId, sourceDatasetId, steps);
            setPreview(res.data);
        } catch (e: any) {
            setPreviewError(e.response?.data?.detail || 'Preview failed');
        } finally {
            setPreviewLoading(false);
        }
    }, [operation, pipelineId, sourceDatasetId, sourceNodeSteps, params]);

    const handleConfirm = () => {
        if (!operation) return;
        onConfirm(operation.key, params);
        onClose();
    };

    if (!operation) return null;

    const renderParam = (param: ParamDef) => {
        const val = params[param.name] ?? '';

        if (param.type === 'column') {
            return (
                <select
                    value={val}
                    onChange={e => setParam(param.name, e.target.value)}
                    className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium focus:border-zinc-900 focus:outline-none"
                >
                    <option value="">Select column...</option>
                    {availableColumns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            );
        }

        if (param.type === 'column_multi') {
            return (
                <div className="flex flex-wrap gap-2">
                    {availableColumns.map(c => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => {
                                const cur: string[] = Array.isArray(val) ? val : [];
                                setParam(param.name, cur.includes(c) ? cur.filter(x => x !== c) : [...cur, c]);
                            }}
                            className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${(Array.isArray(val) ? val : []).includes(c)
                                    ? 'bg-zinc-900 text-white border-zinc-900'
                                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                                }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            );
        }

        if (param.type === 'select') {
            return (
                <select
                    value={val}
                    onChange={e => setParam(param.name, e.target.value)}
                    className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium focus:border-zinc-900 focus:outline-none"
                >
                    <option value="">Select...</option>
                    {param.options?.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
            );
        }

        if (param.type === 'dataset') {
            return (
                <select
                    value={val}
                    onChange={e => setParam(param.name, e.target.value)}
                    className="w-full h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium focus:border-zinc-900 focus:outline-none"
                >
                    <option value="">Select dataset...</option>
                    {allDatasets.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
            );
        }

        return (
            <Input
                value={val}
                onChange={e => setParam(param.name, e.target.value)}
                placeholder={param.label}
                className="h-10 bg-white border-zinc-200 rounded-lg"
            />
        );
    };

    return (
        <Dialog open={open} onOpenChange={v => !v && onClose()}>
            <DialogContent className="sm:max-w-[700px] bg-white rounded-2xl border-none shadow-2xl p-0 overflow-hidden">
                <DialogHeader className="p-6 pb-4 border-b border-zinc-100">
                    <DialogTitle className="text-lg font-bold">{operation.def.label}</DialogTitle>
                    <DialogDescription className="text-zinc-500 text-sm">{operation.def.description}</DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-2 divide-x divide-zinc-100 max-h-[60vh] overflow-auto">
                    {/* Left — Parameters */}
                    <div className="p-6 space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Parameters</p>
                        {operation.def.params.map(param => (
                            <div key={param.name}>
                                <Label className="text-xs font-bold text-zinc-700 mb-1.5 block">
                                    {param.label} {param.optional && <span className="text-zinc-300 font-normal">(optional)</span>}
                                </Label>
                                {renderParam(param)}
                            </div>
                        ))}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchPreview}
                            disabled={previewLoading}
                            className="w-full mt-2 border-zinc-200 text-zinc-700 rounded-lg"
                        >
                            {previewLoading ? <Loader2 size={14} className="animate-spin mr-2" /> : <Eye size={14} className="mr-2" />}
                            Preview Result
                        </Button>
                    </div>

                    {/* Right — Preview */}
                    <div className="p-6">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3">Live Preview</p>
                        {previewError && (
                            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600 font-medium">
                                {previewError}
                            </div>
                        )}
                        {previewLoading && (
                            <div className="py-12 flex flex-col items-center gap-2 text-zinc-300">
                                <Loader2 size={20} className="animate-spin" />
                                <p className="text-xs">Running transformation...</p>
                            </div>
                        )}
                        {preview && !previewLoading && (
                            <div className="overflow-auto max-h-[340px] rounded-xl border border-zinc-100">
                                <div className="mb-2 text-[10px] text-zinc-400 font-bold">
                                    {preview.total_rows} rows · {preview.columns.length} columns
                                </div>
                                <table className="w-full text-xs">
                                    <thead className="bg-zinc-50 sticky top-0">
                                        <tr>
                                            {preview.columns.map((c: string) => (
                                                <th key={c} className="px-2 py-1.5 text-left font-black text-zinc-500 whitespace-nowrap border-r border-zinc-100 last:border-0">{c}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {preview.rows.slice(0, 10).map((row: any, i: number) => (
                                            <tr key={i} className="border-t border-zinc-50">
                                                {preview.columns.map((c: string) => (
                                                    <td key={c} className="px-2 py-1 text-zinc-600 whitespace-nowrap border-r border-zinc-50 last:border-0 font-mono max-w-[100px] truncate">
                                                        {row[c] == null ? <span className="text-zinc-200">null</span> : String(row[c])}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                        {!preview && !previewLoading && !previewError && (
                            <div className="py-12 text-center text-zinc-300">
                                <p className="text-xs">Set parameters and click "Preview Result"</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 pt-4 border-t border-zinc-100 flex items-center justify-end gap-3">
                    <Button variant="ghost" onClick={onClose} className="text-zinc-500 rounded-lg">Cancel</Button>
                    <Button
                        onClick={handleConfirm}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg px-6 font-bold"
                    >
                        <Check size={14} className="mr-2" />
                        Apply Operation
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
