import React from 'react';
import { CheckCircle2, XCircle, Loader2, FolderOpen, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface SavedFile {
    node_id: string;
    label: string;
    path: string;
    rows: number;
    cols: number;
    upload_status: number;
}

interface RunResult {
    status: 'completed' | 'error' | 'running';
    saved_files: SavedFile[];
    errors: { node_id: string; error: string }[];
}

interface RunPipelineDialogProps {
    open: boolean;
    running: boolean;
    result: RunResult | null;
    onClose: () => void;
    onRun: () => void;
    resultNodeCount: number;
}

export const RunPipelineDialog: React.FC<RunPipelineDialogProps> = ({
    open, running, result, onClose, onRun, resultNodeCount
}) => (
    <Dialog open={open} onOpenChange={v => !v && !running && onClose()}>
        <DialogContent className="sm:max-w-[500px] bg-white rounded-2xl border-none shadow-2xl p-0 overflow-hidden">
            <DialogHeader className="p-6 pb-4 border-b border-zinc-100">
                <DialogTitle className="text-lg font-bold">Run Pipeline</DialogTitle>
                <DialogDescription className="text-zinc-500 text-sm">
                    {result
                        ? result.status === 'completed'
                            ? 'Pipeline completed successfully.'
                            : 'Pipeline finished with errors.'
                        : `This will execute your pipeline and save ${resultNodeCount} result file(s) to File Manager.`}
                </DialogDescription>
            </DialogHeader>

            <div className="p-6 space-y-4">
                {running && (
                    <div className="py-8 flex flex-col items-center gap-3 text-zinc-400">
                        <Loader2 size={32} className="animate-spin text-zinc-900" />
                        <p className="text-sm font-medium">Executing pipeline...</p>
                        <p className="text-xs text-zinc-300">Loading data, applying transformations, saving results.</p>
                    </div>
                )}

                {result && !running && (
                    <div className="space-y-3">
                        {/* Saved Files */}
                        {result.saved_files.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Saved Results</p>
                                {result.saved_files.map(f => (
                                    <div key={f.node_id} className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100 mb-2">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                                            <div>
                                                <p className="text-sm font-bold text-zinc-900">{f.label}</p>
                                                <p className="text-[10px] text-zinc-400 font-mono">{f.path}</p>
                                                <p className="text-[10px] text-zinc-400">{f.rows.toLocaleString()} rows · {f.cols} cols</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-100 text-[10px] font-black text-emerald-700 shrink-0">
                                            <FolderOpen size={10} /> Saved
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Errors */}
                        {result.errors.length > 0 && (
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-2">Errors</p>
                                {result.errors.map((e, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-100 mb-2">
                                        <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-xs text-zinc-700 font-bold">Node: {e.node_id}</p>
                                            <p className="text-xs text-red-600 mt-0.5">{e.error}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {!running && !result && resultNodeCount === 0 && (
                    <div className="py-6 text-center">
                        <p className="text-sm font-bold text-zinc-900">No result nodes defined</p>
                        <p className="text-xs text-zinc-400 mt-1">Right-click a node and select "Mark as Result" to define output nodes.</p>
                    </div>
                )}
            </div>

            <div className="p-6 pt-0 flex items-center justify-end gap-3">
                <Button variant="ghost" onClick={onClose} disabled={running} className="text-zinc-500 rounded-lg">
                    {result ? 'Close' : 'Cancel'}
                </Button>
                {!result && (
                    <Button
                        onClick={onRun}
                        disabled={running || resultNodeCount === 0}
                        className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg px-6 font-bold"
                    >
                        {running ? <><Loader2 size={14} className="animate-spin mr-2" />Running...</> : 'Run Pipeline'}
                    </Button>
                )}
            </div>
        </DialogContent>
    </Dialog>
);
