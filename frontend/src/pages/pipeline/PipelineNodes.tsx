import { Handle, Position, NodeResizer } from 'reactflow';
import { Database, Cpu, CheckCircle2, Scissors, Play, XCircle } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface PipelineNode {
    id: string;
    type?: string;
    data: {
        label: string;
        node_type: 'source' | 'transform' | 'result';
        dataset_id?: string;
        op_type?: string;
        step_count?: number;
        status?: string;
        is_result?: boolean;
        onNodeClick?: (nodeId: string) => void;
    };
    position: { x: number; y: number };
    style?: React.CSSProperties;
}

export interface StepDef {
    type: string;
    params: Record<string, any>;
}

export interface NodeStepMap {
    [nodeId: string]: StepDef[];
}

export const SourceNode = ({ data, selected }: { data: PipelineNode['data'], selected: boolean }) => (
    <div
        className="bg-zinc-900 text-white rounded-[2rem] px-8 py-6 w-full h-full shadow-2xl cursor-pointer hover:ring-4 hover:ring-zinc-900/10 transition-all border border-zinc-800 flex items-center"
        onClick={() => data.onNodeClick?.("")}
    >
        <NodeResizer minWidth={240} minHeight={80} isVisible={selected} lineClassName="border-zinc-400" handleClassName="h-3 w-3 bg-white border-2 border-zinc-900 rounded" />
        <Handle type="source" position={Position.Bottom} className="!w-4 !h-4 !bg-zinc-700 !border-2 !border-zinc-900 hover:!bg-zinc-400 transition-colors" />
        <div className="flex items-center gap-4 w-full">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex-shrink-0 flex items-center justify-center shadow-inner">
                <Database size={20} className="text-zinc-300" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Source</p>
                <p className="text-lg font-black leading-tight tracking-tight mt-1 truncate">{data.label}</p>
            </div>
        </div>
    </div>
);

export const TransformNode = ({ data, selected }: { data: PipelineNode['data'], selected: boolean }) => {
    return (
        <div
            className="bg-white border-none rounded-[2rem] px-8 py-6 w-full h-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] ring-1 ring-zinc-200 cursor-pointer hover:ring-zinc-900 transition-all relative group flex items-center"
            onClick={() => data.onNodeClick?.("")}
        >
            <NodeResizer minWidth={240} minHeight={80} isVisible={selected} lineClassName="border-zinc-400" handleClassName="h-3 w-3 bg-white border-2 border-zinc-900 rounded" />
            <Handle type="target" position={Position.Top} className="!w-4 !h-4 !bg-zinc-200 !border-2 !border-white hover:!bg-zinc-900 transition-colors" />
            <Handle type="source" position={Position.Bottom} className="!w-4 !h-4 !bg-zinc-200 !border-2 !border-white hover:!bg-zinc-900 transition-colors" />

            <div className="flex items-center gap-4 w-full">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex-shrink-0 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white transition-all shadow-inner border border-zinc-100">
                    <Cpu size={20} />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                        {data.op_type || 'Transform'}
                    </p>
                    <p className="text-sm font-black text-zinc-900 leading-tight tracking-tight mt-1 truncate">{data.label}</p>
                </div>
            </div>

            {data.step_count && data.step_count > 0 ? (
                <div className="absolute -top-3 -right-3 px-3 py-1 bg-zinc-900 text-white text-[10px] font-black rounded-full shadow-xl border-2 border-white tracking-widest uppercase z-10">
                    {data.step_count} STEP{data.step_count > 1 ? 'S' : ''}
                </div>
            ) : null}
        </div>
    );
};

export const ResultNode = ({ data, selected }: { data: PipelineNode['data'], selected: boolean }) => (
    <div
        className="bg-emerald-50 border-none rounded-[2rem] px-8 py-6 w-full h-full shadow-[0_8px_30px_rgb(16,185,129,0.06)] ring-1 ring-emerald-200 cursor-pointer hover:ring-emerald-500 transition-all relative flex items-center"
        onClick={() => data.onNodeClick?.("")}
    >
        <NodeResizer minWidth={240} minHeight={80} isVisible={selected} lineClassName="border-emerald-400" handleClassName="h-3 w-3 bg-white border-2 border-emerald-500 rounded" />
        <Handle type="target" position={Position.Top} className="!w-4 !h-4 !bg-emerald-300 !border-2 !border-white hover:!bg-emerald-500 transition-colors" />
        <div className="flex items-center gap-4 w-full">
            <div className="w-12 h-12 rounded-2xl bg-white flex-shrink-0 flex items-center justify-center shadow-inner border border-emerald-100">
                <CheckCircle2 size={20} className="text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500">Result</p>
                <p className="text-base font-black text-emerald-900 leading-tight tracking-tight mt-1 truncate">{data.label}</p>
            </div>
        </div>
    </div>
);

// ─── Node Types export (for ReactFlow) ────────────────────────────────────────
export const NODE_TYPES = {
    sourceNode: SourceNode,
    transformNode: TransformNode,
    resultNode: ResultNode,
};

// ─── Operation categories ─────────────────────────────────────────────────────
export const OP_CATEGORIES = ['Transform', 'Clean', 'Aggregate', 'Combine'];

export const STATUS_CONFIG: Record<string, { label: string; color: string; text: string; icon: any }> = {
    draft: { label: 'Draft', color: 'bg-zinc-100', text: 'text-zinc-600', icon: Scissors },
    running: { label: 'Running', color: 'bg-blue-50', text: 'text-blue-700', icon: Play },
    completed: { label: 'Completed', color: 'bg-emerald-50', text: 'text-emerald-700', icon: CheckCircle2 },
    error: { label: 'Error', color: 'bg-red-50', text: 'text-red-700', icon: XCircle },
};
