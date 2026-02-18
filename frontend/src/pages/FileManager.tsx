import React, { useEffect, useState, useMemo } from 'react';
import { fileApi } from '../services/api';
import { useAuthStore } from '../store/authStore';
import {
    Upload, FileText, FileSpreadsheet, File as FileIcon,
    Eye, Trash2, Loader2, FolderOpen, Folder,
    ChevronRight, MoreVertical, Download, Plus, ArrowLeft,
    FileCode, FileImage, FileTerminal, ExternalLink,
    Presentation, FileType, Database, FileJson,
    Image as ImageIcon, FileSearch, Columns, BookOpen,
    ChevronLeft, Layout, Table2, Type, Code2, HardDrive
} from 'lucide-react';
import { formatBytes, formatDate } from '../lib/utils';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface FileMetadata {
    id: string;
    filename: string;
    size: number;
    content_type: string;
    created_at: string;
    is_folder: boolean;
    parent_id: string | null;
}

// ---------------------------------------------------------------------------
// File icon helper
// ---------------------------------------------------------------------------
const getExtension = (filename: string) => filename.split('.').pop()?.toLowerCase() || '';

const FILE_TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
    csv: { icon: <FileSpreadsheet size={18} />, color: 'text-zinc-600', label: 'CSV' },
    tsv: { icon: <FileSpreadsheet size={18} />, color: 'text-zinc-600', label: 'TSV' },
    xlsx: { icon: <FileSpreadsheet size={18} />, color: 'text-emerald-600', label: 'Excel' },
    xls: { icon: <FileSpreadsheet size={18} />, color: 'text-emerald-600', label: 'Excel' },
    parquet: { icon: <FileCode size={18} />, color: 'text-zinc-600', label: 'Parquet' },
    pdf: { icon: <FileText size={18} />, color: 'text-rose-500', label: 'PDF' },
    pptx: { icon: <Presentation size={18} />, color: 'text-orange-500', label: 'PowerPoint' },
    ppt: { icon: <Presentation size={18} />, color: 'text-orange-500', label: 'PowerPoint' },
    docx: { icon: <BookOpen size={18} />, color: 'text-blue-500', label: 'Word' },
    doc: { icon: <BookOpen size={18} />, color: 'text-blue-500', label: 'Word' },
    json: { icon: <FileCode size={18} />, color: 'text-amber-500', label: 'JSON' },
    png: { icon: <FileImage size={18} />, color: 'text-purple-500', label: 'Image' },
    jpg: { icon: <FileImage size={18} />, color: 'text-purple-500', label: 'Image' },
    jpeg: { icon: <FileImage size={18} />, color: 'text-purple-500', label: 'Image' },
    gif: { icon: <FileImage size={18} />, color: 'text-purple-500', label: 'GIF' },
    webp: { icon: <FileImage size={18} />, color: 'text-purple-500', label: 'Image' },
    svg: { icon: <FileImage size={18} />, color: 'text-pink-500', label: 'SVG' },
    bmp: { icon: <FileImage size={18} />, color: 'text-purple-400', label: 'BMP' },
    ico: { icon: <FileImage size={18} />, color: 'text-purple-400', label: 'Icon' },
    db: { icon: <Database size={18} />, color: 'text-zinc-600', label: 'SQLite' },
    sqlite: { icon: <Database size={18} />, color: 'text-zinc-600', label: 'SQLite' },
    sqlite3: { icon: <Database size={18} />, color: 'text-zinc-600', label: 'SQLite' },
    mdb: { icon: <Database size={18} />, color: 'text-teal-600', label: 'Access' },
    accdb: { icon: <Database size={18} />, color: 'text-teal-600', label: 'Access' },
    txt: { icon: <FileText size={18} />, color: 'text-zinc-500', label: 'Text' },
    md: { icon: <FileText size={18} />, color: 'text-zinc-600', label: 'Markdown' },
    log: { icon: <FileTerminal size={18} />, color: 'text-zinc-400', label: 'Log' },
    xml: { icon: <FileCode size={18} />, color: 'text-orange-600', label: 'XML' },
    html: { icon: <FileCode size={18} />, color: 'text-orange-500', label: 'HTML' },
    css: { icon: <FileCode size={18} />, color: 'text-blue-400', label: 'CSS' },
    js: { icon: <FileCode size={18} />, color: 'text-yellow-500', label: 'JavaScript' },
    ts: { icon: <FileCode size={18} />, color: 'text-blue-500', label: 'TypeScript' },
    py: { icon: <FileCode size={18} />, color: 'text-green-500', label: 'Python' },
    java: { icon: <FileCode size={18} />, color: 'text-red-500', label: 'Java' },
    sql: { icon: <FileCode size={18} />, color: 'text-indigo-500', label: 'SQL' },
    yaml: { icon: <FileCode size={18} />, color: 'text-rose-400', label: 'YAML' },
    yml: { icon: <FileCode size={18} />, color: 'text-rose-400', label: 'YAML' },
    toml: { icon: <FileCode size={18} />, color: 'text-orange-400', label: 'TOML' },
    sh: { icon: <FileTerminal size={18} />, color: 'text-green-700', label: 'Shell' },
    go: { icon: <FileCode size={18} />, color: 'text-cyan-500', label: 'Go' },
    rs: { icon: <FileCode size={18} />, color: 'text-orange-600', label: 'Rust' },
    rb: { icon: <FileCode size={18} />, color: 'text-red-600', label: 'Ruby' },
    php: { icon: <FileCode size={18} />, color: 'text-violet-500', label: 'PHP' },
    swift: { icon: <FileCode size={18} />, color: 'text-orange-500', label: 'Swift' },
    kt: { icon: <FileCode size={18} />, color: 'text-purple-600', label: 'Kotlin' },
    r: { icon: <FileCode size={18} />, color: 'text-blue-900', label: 'R' },
    jsx: { icon: <FileCode size={18} />, color: 'text-cyan-400', label: 'JSX' },
    tsx: { icon: <FileCode size={18} />, color: 'text-blue-400', label: 'TSX' },
    vue: { icon: <FileCode size={18} />, color: 'text-emerald-500', label: 'Vue' },
};

const getFileConfig = (filename: string) => {
    const ext = getExtension(filename);
    return FILE_TYPE_CONFIG[ext] || { icon: <FileIcon size={18} />, color: 'text-zinc-400', label: ext.toUpperCase() || 'FILE' };
};

// ---------------------------------------------------------------------------
// Preview Renderers
// ---------------------------------------------------------------------------

const TablePreview = ({ data }: { data: any }) => {
    if (!data?.table_data) return null;
    const { columns, rows, dtypes } = data.table_data;
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 bg-white">
                <div className="p-0">
                    <Table>
                        <TableHeader className="bg-zinc-50/80 sticky top-0 z-10 backdrop-blur-sm">
                            <TableRow>
                                <TableHead className="w-12 font-bold text-zinc-400 bg-zinc-50/50 border-b text-center px-3 py-3 text-[10px]">#</TableHead>
                                {columns.map((col: string) => (
                                    <TableHead key={col} className="font-bold text-zinc-900 bg-zinc-50/50 border-b whitespace-nowrap px-5 py-3">
                                        <div className="flex flex-col">
                                            <span>{col}</span>
                                            {dtypes?.[col] && <span className="text-[9px] text-zinc-400 font-normal uppercase">{dtypes[col]}</span>}
                                        </div>
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((row: any, i: number) => (
                                <TableRow key={i} className="hover:bg-zinc-50/50 transition-colors">
                                    <TableCell className="text-[10px] text-zinc-300 font-mono text-center border-r border-zinc-100/50">{i + 1}</TableCell>
                                    {columns.map((col: string) => (
                                        <TableCell key={col} className="text-zinc-600 whitespace-nowrap font-mono text-[11px] px-5 py-2.5 border-r border-zinc-100/30 last:border-0">
                                            {row[col] === null ? <span className="text-zinc-300 italic">null</span> : String(row[col])}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </ScrollArea>
            <div className="p-4 bg-white border-t border-zinc-100 flex justify-between items-center text-xs font-semibold shrink-0">
                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-zinc-400">
                        <Columns size={14} /> {columns.length} columns
                    </span>
                    <span className="w-1 h-1 rounded-full bg-zinc-200" />
                    <span className="flex items-center gap-1.5 text-zinc-400">
                        <Table2 size={14} /> {data.table_data.total_rows} rows shown
                    </span>
                </div>
            </div>
        </div>
    );
};

const ImagePreview = ({ data }: { data: any }) => {
    if (!data?.content) return null;
    return (
        <div className="flex-1 flex flex-col">
            <div className="flex-1 flex items-center justify-center p-8 bg-[repeating-conic-gradient(#f4f4f5_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
                <img
                    src={data.content}
                    alt={data.filename}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-xl ring-1 ring-black/5"
                />
            </div>
            <div className="p-4 bg-white border-t border-zinc-100 flex items-center gap-6 text-xs font-semibold text-zinc-400 shrink-0">
                {data.metadata?.width && <span>{data.metadata.width} × {data.metadata.height} px</span>}
                <span>{data.metadata?.format}</span>
                <span>{formatBytes(data.file_size)}</span>
            </div>
        </div>
    );
};

const PdfPreview = ({ data, fileId }: { data: any; fileId: string }) => {
    const [textView, setTextView] = useState(false);
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 bg-white border-b border-zinc-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4 text-xs font-semibold text-zinc-400">
                    <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md">{data.metadata?.num_pages} pages</span>
                    {data.metadata?.title && <span>{data.metadata.title}</span>}
                    {data.metadata?.author && <span>by {data.metadata.author}</span>}
                </div>
                <div className="flex gap-2">
                    <Button variant={textView ? "default" : "outline"} size="sm" onClick={() => setTextView(!textView)} className="text-xs h-7">
                        <Type size={12} className="mr-1" /> {textView ? 'PDF View' : 'Text View'}
                    </Button>
                </div>
            </div>
            {textView ? (
                <ScrollArea className="flex-1 bg-white">
                    <div className="p-6 space-y-6">
                        {data.pages?.map((page: any) => (
                            <div key={page.page_number} className="space-y-2">
                                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Page {page.page_number}</div>
                                <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-100 font-mono text-xs text-zinc-600 leading-relaxed whitespace-pre-wrap">
                                    {page.text || <span className="italic text-zinc-300">No extractable text</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            ) : (
                <iframe
                    src={`${fileApi.getDownloadUrl(fileId)}#toolbar=0`}
                    className="w-full flex-1 border-0 bg-white"
                    title="PDF Preview"
                />
            )}
        </div>
    );
};

const TextPreview = ({ data }: { data: any }) => {
    if (!data?.text_content) return null;
    const lines = data.text_content.split('\n');
    const ext = getExtension(data.filename);
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 bg-white border-b border-zinc-100 flex items-center gap-4 text-xs font-semibold text-zinc-400 shrink-0">
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md uppercase">{ext}</span>
                <span>{data.metadata?.total_lines} lines</span>
                <span>{formatBytes(data.file_size)}</span>
                {data.metadata?.json_type && <span className="px-2.5 py-1 bg-amber-50 text-amber-600 rounded-md">JSON {data.metadata.json_type}</span>}
            </div>
            <ScrollArea className="flex-1 bg-[#1e1e2e]">
                <div className="p-0 font-mono text-[12px] leading-[1.8]">
                    {lines.map((line: string, i: number) => (
                        <div key={i} className="flex hover:bg-white/5 transition-colors">
                            <span className="w-14 text-right text-zinc-600 select-none px-3 py-0 border-r border-zinc-700/50 shrink-0">{i + 1}</span>
                            <span className="px-4 py-0 text-zinc-300 whitespace-pre-wrap break-all">{line || ' '}</span>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
};

const PresentationPreview = ({ data }: { data: any }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    if (!data?.pages?.length) return null;
    const slide = data.pages[currentSlide];
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 bg-white border-b border-zinc-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4 text-xs font-semibold text-zinc-400">
                    <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md">{data.metadata?.num_slides} slides</span>
                    {data.metadata?.slide_dimensions && <span>{data.metadata.slide_dimensions}</span>}
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentSlide === 0} onClick={() => setCurrentSlide(prev => prev - 1)}>
                        <ChevronLeft size={14} />
                    </Button>
                    <span className="text-xs font-bold text-zinc-600 min-w-[60px] text-center">{currentSlide + 1} / {data.pages.length}</span>
                    <Button variant="outline" size="icon" className="h-7 w-7" disabled={currentSlide === data.pages.length - 1} onClick={() => setCurrentSlide(prev => prev + 1)}>
                        <ChevronRight size={14} />
                    </Button>
                </div>
            </div>
            <ScrollArea className="flex-1 bg-zinc-100">
                <div className="p-8 flex justify-center">
                    <div className="bg-white rounded-xl shadow-xl ring-1 ring-black/5 w-full max-w-3xl aspect-[16/9] p-12 flex flex-col justify-center">
                        <div className="space-y-6">
                            {slide.title && (
                                <h2 className="text-3xl font-black text-zinc-900 tracking-tight">{slide.title}</h2>
                            )}
                            {slide.content?.map((text: string, i: number) => (
                                <p key={i} className="text-zinc-600 text-lg leading-relaxed">{text}</p>
                            ))}
                            {!slide.title && !slide.content?.length && (
                                <p className="text-zinc-300 text-center italic text-lg">Slide {slide.slide_number} — No text content</p>
                            )}
                        </div>
                        {slide.notes && (
                            <div className="mt-auto pt-6 border-t border-zinc-100">
                                <p className="text-xs text-zinc-400"><span className="font-bold">Notes:</span> {slide.notes}</p>
                            </div>
                        )}
                    </div>
                </div>
            </ScrollArea>
            {/* Slide thumbnails */}
            <div className="p-3 bg-white border-t border-zinc-100 shrink-0">
                <ScrollArea className="w-full" style={{ height: 64 }}>
                    <div className="flex gap-2">
                        {data.pages.map((s: any, i: number) => (
                            <button
                                key={i}
                                onClick={() => setCurrentSlide(i)}
                                className={`shrink-0 w-20 h-14 rounded-lg border-2 transition-all flex items-center justify-center text-[9px] font-bold ${i === currentSlide
                                    ? 'border-zinc-900 bg-zinc-100 text-zinc-900'
                                    : 'border-zinc-200 bg-zinc-50 text-zinc-400 hover:border-zinc-300'
                                    }`}
                            >
                                {s.title ? s.title.substring(0, 12) : `Slide ${i + 1}`}
                            </button>
                        ))}
                    </div>
                </ScrollArea>
            </div>
        </div>
    );
};

const DocumentPreview = ({ data }: { data: any }) => {
    if (!data?.pages?.[0]) return null;
    const doc = data.pages[0];
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 bg-white border-b border-zinc-100 flex items-center gap-4 text-xs font-semibold text-zinc-400 shrink-0">
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md">{data.metadata?.num_paragraphs} paragraphs</span>
                {data.metadata?.num_tables > 0 && <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md">{data.metadata.num_tables} tables</span>}
                {data.metadata?.title && <span>{data.metadata.title}</span>}
                {data.metadata?.author && <span>by {data.metadata.author}</span>}
            </div>
            <ScrollArea className="flex-1 bg-white">
                <div className="max-w-3xl mx-auto p-8 space-y-3">
                    {doc.paragraphs?.map((para: any, i: number) => (
                        <div key={i}>
                            {para.is_heading ? (
                                <h3 className="text-xl font-bold text-zinc-900 mt-6 mb-2">{para.text}</h3>
                            ) : (
                                <p className="text-zinc-600 leading-relaxed text-[15px]">{para.text}</p>
                            )}
                        </div>
                    ))}
                    {doc.tables?.map((table: any, ti: number) => (
                        <div key={`table-${ti}`} className="my-6 rounded-lg border border-zinc-200 overflow-hidden">
                            <div className="px-4 py-2 bg-zinc-50 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                                Table {ti + 1} — {table.num_rows} rows × {table.num_cols} columns
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <tbody>
                                        {table.sample_rows?.slice(0, 20).map((row: string[], ri: number) => (
                                            <tr key={ri} className={ri === 0 ? 'bg-zinc-50 font-semibold' : 'hover:bg-zinc-50/50'}>
                                                {row.map((cell: string, ci: number) => (
                                                    <td key={ci} className="px-4 py-2 border-b border-zinc-100 text-zinc-600">{cell}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
};

const DatabasePreview = ({ data }: { data: any }) => {
    const [activeTable, setActiveTable] = useState(0);
    if (!data?.pages?.length) return null;
    const table = data.pages[activeTable];
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-3 bg-white border-b border-zinc-100 flex items-center gap-4 text-xs font-semibold text-zinc-400 shrink-0">
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded-md">{data.metadata?.num_tables} tables</span>
                <span>SQLite Database</span>
            </div>
            <div className="flex flex-1 overflow-hidden">
                {/* Table list sidebar */}
                <div className="w-48 bg-zinc-50 border-r border-zinc-100 overflow-y-auto shrink-0">
                    <div className="p-2">
                        {data.pages.map((t: any, i: number) => (
                            <button
                                key={t.name}
                                onClick={() => setActiveTable(i)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all mb-0.5 ${i === activeTable
                                    ? 'bg-zinc-900 text-white shadow-lg shadow-zinc-900/10'
                                    : 'text-zinc-600 hover:bg-white hover:shadow-sm'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="truncate">{t.name}</span>
                                    <span className={`text-[9px] ${i === activeTable ? 'text-zinc-400' : 'text-zinc-400'}`}>{t.row_count}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
                {/* Table data */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div className="p-3 bg-zinc-50/50 border-b border-zinc-100 flex items-center gap-4 text-xs shrink-0">
                        <span className="font-bold text-zinc-700">{table.name}</span>
                        <span className="text-zinc-400">{table.row_count} rows</span>
                        <span className="text-zinc-400">{table.columns?.length} columns</span>
                    </div>
                    <ScrollArea className="flex-1 bg-white">
                        <Table>
                            <TableHeader className="bg-zinc-50/80 sticky top-0 z-10">
                                <TableRow>
                                    {table.columns?.map((col: any) => (
                                        <TableHead key={col.name} className="font-bold text-zinc-900 whitespace-nowrap px-4 py-2.5">
                                            <div className="flex flex-col">
                                                <span>{col.name}</span>
                                                <span className="text-[9px] text-zinc-400 font-normal uppercase">{col.type}</span>
                                            </div>
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {table.sample_data?.map((row: any, i: number) => (
                                    <TableRow key={i} className="hover:bg-zinc-50/30">
                                        {table.columns?.map((col: any) => (
                                            <TableCell key={col.name} className="text-zinc-600 whitespace-nowrap font-mono text-[11px] px-4 py-2 border-r border-zinc-100/30 last:border-0">
                                                {row[col.name] === null ? <span className="text-zinc-300 italic">null</span> : String(row[col.name])}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
            </div>
        </div>
    );
};

const UnsupportedPreview = ({ data, fileId }: { data: any; fileId: string }) => (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
        <div className="w-20 h-20 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-zinc-200">
            <FileSearch className="text-zinc-400 w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-zinc-900">Preview Not Available</h3>
        <p className="text-zinc-500 mt-2 max-w-sm">
            {data?.metadata?.message || "This file format doesn't support in-browser preview. Download it to view locally."}
        </p>
        <Button className="mt-8 bg-zinc-900 text-white" asChild>
            <a href={fileApi.getDownloadUrl(fileId)} download>
                <Download className="mr-2 h-4 w-4" />
                Download File
            </a>
        </Button>
    </div>
);

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
import AccessDenied from '../components/AccessDenied';

const FileManager = () => {
    const [files, setFiles] = useState<FileMetadata[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [hasPermission, setHasPermission] = useState(true);
    const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
    const [breadcrumbs, setBreadcrumbs] = useState<{ id: string | null, name: string }[]>([
        { id: null, name: 'Home' }
    ]);
    const user = useAuthStore((state) => state.user);
    const currentWorkspaceId = useAuthStore((state) => state.currentWorkspaceId);

    // View mode state (if needed for future)
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        setCurrentFolderId(null);
        setBreadcrumbs([{ id: null, name: 'Home' }]);
    }, [currentWorkspaceId]);

    const [showNewFolder, setShowNewFolder] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [creatingFolder, setCreatingFolder] = useState(false);

    const [previewData, setPreviewData] = useState<any>(null);
    const [activeFile, setActiveFile] = useState<FileMetadata | null>(null);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    // Rename state
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingName, setEditingName] = useState('');

    const startEditing = (file: FileMetadata) => {
        setEditingId(file.id);
        const nameWithoutExt = file.is_folder ? file.filename : file.filename.substring(0, file.filename.lastIndexOf('.'));
        setEditingName(nameWithoutExt);
    };

    const handleRename = async (file: FileMetadata) => {
        if (!editingName.trim() || editingName === file.filename) {
            setEditingId(null);
            return;
        }

        const ext = file.is_folder ? '' : file.filename.substring(file.filename.lastIndexOf('.'));
        const newFullName = file.is_folder ? editingName : `${editingName}${ext}`;

        try {
            await fileApi.rename(file.id, newFullName);
            toast.success('Renamed successfully');
            fetchFiles();
        } catch (err: any) {
            toast.error(err.response?.data?.detail || 'Rename failed');
        } finally {
            setEditingId(null);
        }
    };

    const fetchFiles = async () => {
        if (!currentWorkspaceId) return;
        try {
            setLoading(true);
            setHasPermission(true);
            const { data } = await fileApi.list(currentWorkspaceId, currentFolderId);
            setFiles(data);
        } catch (err: any) {
            console.error(err);
            if (err.response?.status === 403) {
                setHasPermission(false);
            } else {
                toast.error('Failed to load files');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [currentFolderId, currentWorkspaceId]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length || !currentWorkspaceId) return;

        setUploading(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('workspace_id', currentWorkspaceId);
        if (currentFolderId) formData.append('parent_id', currentFolderId);

        const promise = fileApi.upload(formData);

        toast.promise(promise, {
            loading: `Uploading ${file.name}...`,
            success: () => {
                fetchFiles();
                setUploading(false);
                return `${file.name} uploaded successfully`;
            },
            error: (err) => {
                setUploading(false);
                return `Upload failed: ${err.response?.data?.detail || 'Unknown error'}`;
            },
        });

        try {
            await promise;
        } catch (err) {
            // Error handled by toast.promise
        } finally {
            e.target.value = '';
        }
    };

    const handleCreateFolder = async () => {
        if (!newFolderName.trim() || !currentWorkspaceId) return;
        setCreatingFolder(true);
        try {
            await fileApi.createFolder({
                folder_name: newFolderName,
                workspace_id: currentWorkspaceId,
                parent_id: currentFolderId
            });
            toast.success('Folder created');
            setShowNewFolder(false);
            setNewFolderName('');
            fetchFiles();
        } catch (err) {
            toast.error('Failed to create folder');
        } finally {
            setCreatingFolder(false);
        }
    };

    const navigateToFolder = (folderId: string | null, folderName: string) => {
        if (folderId === currentFolderId) return;

        setCurrentFolderId(folderId);

        if (folderId === null) {
            setBreadcrumbs([{ id: null, name: 'Home' }]);
        } else {
            const existingIndex = breadcrumbs.findIndex(b => b.id === folderId);
            if (existingIndex !== -1) {
                setBreadcrumbs(breadcrumbs.slice(0, existingIndex + 1));
            } else {
                setBreadcrumbs([...breadcrumbs, { id: folderId, name: folderName }]);
            }
        }
    };

    const handlePreview = async (file: FileMetadata) => {
        setActiveFile(file);
        setShowPreview(true);
        setPreviewLoading(true);
        setPreviewData(null);

        try {
            const { data } = await fileApi.preview(file.id);
            setPreviewData(data);
        } catch (err) {
            console.error(err);
            // Fallback: show as unsupported with download option
            setPreviewData({
                file_id: file.id,
                filename: file.filename,
                file_size: file.size,
                preview_type: 'unsupported',
                metadata: { message: 'Preview generation failed. Download the file to view.' }
            });
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleDelete = async (file: FileMetadata) => {
        // Simple confirmation for now
        if (!window.confirm(`Are you sure you want to delete "${file.filename}"? This action cannot be undone.`)) return;

        const promise = fileApi.delete(file.id);
        toast.promise(promise, {
            loading: 'Deleting file...',
            success: () => {
                fetchFiles();
                return 'File deleted successfully';
            },
            error: (err) => `Failed to delete file: ${err.message}`,
        });
    };

    const getFileIcon = (file: FileMetadata) => {
        if (file.is_folder) return <Folder className="text-zinc-800 fill-zinc-200" size={20} />;
        const config = getFileConfig(file.filename);
        return <span className={config.color}>{config.icon}</span>;
    };

    const getPreviewTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            table: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
            image: 'bg-purple-50 text-purple-600 ring-purple-200',
            pdf: 'bg-rose-50 text-rose-600 ring-rose-200',
            text: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
            presentation: 'bg-orange-50 text-orange-600 ring-orange-200',
            document: 'bg-blue-50 text-blue-600 ring-blue-200',
            database: 'bg-cyan-50 text-cyan-600 ring-cyan-200',
            unsupported: 'bg-zinc-100 text-zinc-400 ring-zinc-200',
        };
        return colors[type] || colors.unsupported;
    };

    const renderPreview = () => {
        if (!previewData) return null;
        const type = previewData.preview_type;
        switch (type) {
            case 'table': return <TablePreview data={previewData} />;
            case 'image': return <ImagePreview data={previewData} />;
            case 'pdf': return <PdfPreview data={previewData} fileId={activeFile?.id || ''} />;
            case 'text': return <TextPreview data={previewData} />;
            case 'presentation': return <PresentationPreview data={previewData} />;
            case 'document': return <DocumentPreview data={previewData} />;
            case 'database': return <DatabasePreview data={previewData} />;
            default: return <UnsupportedPreview data={previewData} fileId={activeFile?.id || ''} />;
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 border-zinc-200">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 font-display">Storage Manager</h1>
                    <Breadcrumb>
                        <BreadcrumbList>
                            {breadcrumbs.map((b, i) => (
                                <React.Fragment key={b.name + i}>
                                    <BreadcrumbItem>
                                        <BreadcrumbLink
                                            className="cursor-pointer hover:text-zinc-900 transition-colors"
                                            onClick={() => navigateToFolder(b.id, b.name)}
                                        >
                                            {b.name}
                                        </BreadcrumbLink>
                                    </BreadcrumbItem>
                                    {i < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                                </React.Fragment>
                            ))}
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        onClick={() => setShowNewFolder(true)}
                        className="bg-white hover:bg-zinc-50 border-zinc-200"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        New Folder
                    </Button>
                    <input
                        type="file"
                        id="file-upload"
                        className="hidden"
                        onChange={handleUpload}
                        disabled={uploading}
                    />
                    <Button asChild variant="default" className="shadow-lg shadow-zinc-900/10 active:scale-95 transition-all bg-zinc-900 text-white hover:bg-zinc-800">
                        <label htmlFor="file-upload" className="cursor-pointer">
                            {uploading ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Upload className="mr-2 h-4 w-4" />}
                            {uploading ? 'Uploading...' : 'Upload File'}
                        </label>
                    </Button>
                </div>
            </div>

            <div>
                {/* Access Denied State */}
                {!hasPermission ? (
                    <div className="py-12">
                        <AccessDenied
                            title="Restricted Folder Access"
                            message="You do not have permission to view files in this workspace. Please contact your administrator for access."
                        />
                    </div>
                ) : (
                    <div>
                        {loading ? (
                            <div className="h-64 flex flex-col items-center justify-center text-zinc-400 gap-4">
                                <Loader2 className="animate-spin h-8 w-8 text-zinc-900" />
                                <p className="text-sm font-medium">Fetching contents...</p>
                            </div>
                        ) : files.length === 0 ? (
                            <div className="h-80 flex flex-col items-center justify-center text-center p-8">
                                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mb-4 ring-8 ring-zinc-50">
                                    <FolderOpen className="text-zinc-400 w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-semibold text-zinc-900">This folder is empty</h3>
                                <p className="text-zinc-500 text-sm max-w-[280px] mt-2">
                                    Start by uploading files or creating subfolders to organize your data.
                                </p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[45%]">Name</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Modified</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {files.map((file) => (
                                        <TableRow
                                            key={file.id}
                                            className="group hover:bg-zinc-50/80 transition-all cursor-default"
                                            onDoubleClick={() => file.is_folder ? navigateToFolder(file.id, file.filename) : handlePreview(file)}
                                        >
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2.5 bg-white rounded-lg border border-zinc-100 shadow-sm group-hover:border-zinc-200 transition-colors">
                                                        {getFileIcon(file)}
                                                    </div>
                                                    <div className="flex flex-col flex-1">
                                                        {editingId === file.id ? (
                                                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                                <Input
                                                                    value={editingName}
                                                                    onChange={(e) => setEditingName(e.target.value)}
                                                                    className="h-7 text-xs"
                                                                    autoFocus
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') handleRename(file);
                                                                        if (e.key === 'Escape') setEditingId(null);
                                                                    }}
                                                                    onBlur={() => handleRename(file)}
                                                                />
                                                                {!file.is_folder && <span className="text-xs text-zinc-400">{getExtension(file.filename)}</span>}
                                                            </div>
                                                        ) : (
                                                            <span
                                                                className="font-semibold text-zinc-800 tracking-tight cursor-pointer hover:text-zinc-900 truncate max-w-[200px]"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    startEditing(file);
                                                                }}
                                                                title="Click to rename"
                                                            >
                                                                {file.filename}
                                                            </span>
                                                        )}
                                                        <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                                                            {file.is_folder ? 'Folder' : getFileConfig(file.filename).label}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-zinc-500 font-mono text-xs">
                                                {formatBytes(file.size)}
                                            </TableCell>
                                            <TableCell>
                                                {!file.is_folder && (
                                                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold ring-1 ring-inset uppercase tracking-wider ${getPreviewTypeColor(
                                                        (() => {
                                                            const ext = getExtension(file.filename);
                                                            const map: Record<string, string> = {
                                                                csv: 'table', tsv: 'table', xlsx: 'table', xls: 'table', parquet: 'table',
                                                                pdf: 'pdf', png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', svg: 'image',
                                                                pptx: 'presentation', ppt: 'presentation', docx: 'document', doc: 'document',
                                                                db: 'database', sqlite: 'database', sqlite3: 'database',
                                                                json: 'text', txt: 'text', md: 'text', py: 'text', js: 'text', ts: 'text',
                                                            };
                                                            return map[ext] || 'unsupported';
                                                        })()
                                                    )
                                                        }`}>
                                                        {getFileConfig(file.filename).label}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-zinc-500 text-xs font-medium">{formatDate(file.created_at)}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {file.is_folder ? (
                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                                                                onClick={() => navigateToFolder(file.id, file.filename)}
                                                            >
                                                                <ChevronRight className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-zinc-400 hover:text-red-600 hover:bg-red-50"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDelete(file);
                                                                }}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                    <MoreVertical className="h-4 w-4 text-zinc-400" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="w-48">
                                                                <DropdownMenuItem onClick={() => handlePreview(file)}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    <span>Preview</span>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem asChild>
                                                                    <a href={fileApi.getDownloadUrl(file.id)} target="_blank" rel="noopener noreferrer">
                                                                        <Download className="mr-2 h-4 w-4" />
                                                                        <span>Download</span>
                                                                    </a>
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                                                    onClick={() => handleDelete(file)}
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    <span>Delete</span>
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </div>
                )}
            </div>

            {/* New Folder Dialog */}
            <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>Create New Folder</DialogTitle>
                        <DialogDescription>
                            Enter a name for your new folder in {breadcrumbs[breadcrumbs.length - 1].name}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Folder Name</Label>
                            <Input
                                id="name"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                placeholder="Reports, Datasets, etc."
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowNewFolder(false)}>Cancel</Button>
                        <Button onClick={handleCreateFolder} disabled={creatingFolder || !newFolderName} className="bg-zinc-900 text-white hover:bg-zinc-800">
                            {creatingFolder && <Loader2 className="animate-spin mr-2 h-4 w-4" />}
                            Create Folder
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Universal Preview Modal */}
            <Dialog open={showPreview} onOpenChange={setShowPreview}>
                <DialogContent className="max-w-6xl w-[95vw] h-[85vh] flex flex-col p-0 overflow-hidden shadow-2xl border-zinc-200/60 bg-white">
                    <DialogHeader className="p-5 pb-4 border-b border-zinc-100 bg-white/50 backdrop-blur-md shrink-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-zinc-50 rounded-lg border border-zinc-100">
                                    {activeFile && getFileIcon(activeFile)}
                                </div>
                                <div>
                                    <DialogTitle className="text-lg font-bold text-zinc-900 leading-none">
                                        {activeFile?.filename}
                                    </DialogTitle>
                                    <DialogDescription className="mt-1 flex items-center gap-2 text-xs font-medium text-zinc-400">
                                        <span>{formatBytes(activeFile?.size || 0)}</span>
                                        {previewData?.preview_type && (
                                            <>
                                                <span className="w-1 h-1 rounded-full bg-zinc-200" />
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ring-1 ring-inset ${getPreviewTypeColor(previewData.preview_type)}`}>
                                                    {previewData.preview_type}
                                                </span>
                                            </>
                                        )}
                                    </DialogDescription>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" asChild>
                                    <a href={fileApi.getDownloadUrl(activeFile?.id || '')} target="_blank" rel="noopener noreferrer">
                                        <Download className="mr-2 h-4 w-4" />
                                        Download
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 bg-zinc-50/50 overflow-hidden flex flex-col">
                        {previewLoading ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 gap-4">
                                <div className="w-12 h-12 rounded-full border-4 border-zinc-200 border-t-zinc-900 animate-spin" />
                                <p className="font-semibold text-zinc-500 animate-pulse">Generating preview...</p>
                            </div>
                        ) : (
                            renderPreview()
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div >
    );
};

export default FileManager;
