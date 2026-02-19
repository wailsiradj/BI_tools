import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Folder, Database, Settings, LogOut,
    ChevronsUpDown, Globe, CheckCircle2, Building2,
    Command, Box, Activity, Users, Table2, BarChart3, Layout
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { workspaceApi } from '../services/api';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from '@/components/ui/scroll-area';

const Sidebar = () => {
    const logout = useAuthStore((state) => state.logout);
    const user = useAuthStore((state) => state.user);
    const currentWorkspaceId = useAuthStore((state) => state.currentWorkspaceId);
    const setCurrentWorkspace = useAuthStore((state) => state.setCurrentWorkspace);
    const [workspaces, setWorkspaces] = useState<any[]>([]);

    useEffect(() => {
        const fetchWorkspaces = async () => {
            try {
                const response = await workspaceApi.list();
                setWorkspaces(response.data);
                if (!currentWorkspaceId && response.data.length > 0) {
                    setCurrentWorkspace(response.data[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch workspaces", error);
            }
        };
        fetchWorkspaces();
    }, [currentWorkspaceId, setCurrentWorkspace]);

    const activeWorkspace = workspaces.find(w => w.id === currentWorkspaceId);

    const moduleNav = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Folder, label: 'Files & Assets', path: '/files' },
        { icon: Database, label: 'Data Sources', path: '/sources' },
        { icon: Table2, label: 'Datasets', path: '/datasets' },
        { icon: Activity, label: 'Pipelines', path: '/pipelines' },
        { icon: BarChart3, label: 'Visualizations', path: '/visualizations' },
        { icon: Layout, label: 'Dashboards', path: '/dashboards' },
    ];

    const orgNav = [
        { icon: Building2, label: 'Company Overview', path: '/company', end: true },
        { icon: Users, label: 'User Management', path: '/company/users' },
        { icon: Settings, label: 'Company Settings', path: '/company/settings' },
    ];

    const NavItem = ({ item }: { item: any }) => (
        <NavLink
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
                cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg transition-all duration-200 group/item mb-1",
                    isActive
                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md shadow-black/10"
                        : "text-sidebar-foreground/70 hover:text-white hover:bg-white/5"
                )
            }
        >
            {({ isActive }) => (
                <>
                    <div className="flex items-center gap-3">
                        <item.icon size={16} className={cn("transition-colors", isActive ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/50 group-hover/item:text-sidebar-foreground")} />
                        <span className="text-sm font-medium tracking-tight">{item.label}</span>
                    </div>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-sidebar-primary-foreground shadow-sm" />}
                </>
            )}
        </NavLink>
    );

    return (
        <aside className="h-screen w-[280px] bg-sidebar text-sidebar-foreground flex flex-col shadow-2xl border-r border-sidebar-border relative z-50">
            {/* 1. Company Identity Header */}
            <div className="p-5 pb-2">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shadow-lg shadow-black/20 ring-1 ring-white/10 overflow-hidden shrink-0">
                        {user?.company?.logo_url ? (
                            <img src={user.company.logo_url} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xs font-bold text-white">{user?.company?.name?.charAt(0) || 'B'}</span>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h1 className="text-sm font-bold text-white tracking-tight truncate">
                            {user?.company?.name || 'BI Platform'}
                        </h1>
                        <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            <span className="text-[10px] text-sidebar-foreground/50 uppercase font-medium tracking-wider">Digital Twin Online</span>
                        </div>
                    </div>
                </div>

                {/* 2. Workspace Context Switcher */}
                <div className="mb-2">
                    <label className="text-[10px] font-bold text-sidebar-foreground/30 uppercase tracking-widest pl-1 mb-2 block">
                        Active Digital Unit
                    </label>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="w-full justify-between h-10 bg-sidebar-accent/50 border-sidebar-border hover:bg-sidebar-accent text-sidebar-foreground transition-all rounded-lg px-3">
                                <div className="flex items-center gap-2.5 overflow-hidden">
                                    <Box size={14} className="text-sidebar-primary" />
                                    <span className="truncate text-xs font-semibold">{activeWorkspace?.name || 'Select Workspace...'}</span>
                                </div>
                                <ChevronsUpDown size={12} className="text-sidebar-foreground/30" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-[240px] bg-sidebar border-sidebar-border text-sidebar-foreground p-1" align="start">
                            <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-sidebar-foreground/40 px-2 py-1.5">Switch Workspace</DropdownMenuLabel>
                            {workspaces.map((ws) => (
                                <DropdownMenuItem
                                    key={ws.id}
                                    onClick={() => setCurrentWorkspace(ws.id)}
                                    className={cn(
                                        "flex items-center justify-between cursor-pointer focus:bg-sidebar-accent focus:text-white transition-colors rounded-md px-2 py-2 mb-0.5",
                                        currentWorkspaceId === ws.id && "bg-sidebar-accent/50 text-white"
                                    )}
                                >
                                    <div className="flex items-center gap-2">
                                        <Box size={14} className={currentWorkspaceId === ws.id ? "text-sidebar-primary" : "text-sidebar-foreground/40"} />
                                        <span className="text-xs font-medium">{ws.name}</span>
                                    </div>
                                    {currentWorkspaceId === ws.id && <CheckCircle2 size={12} className="text-sidebar-primary" />}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* 3. Navigation */}
            <ScrollArea className="flex-1 px-3 py-2">
                <div className="space-y-6">
                    {/* Module Group */}
                    <div>
                        <div className="flex items-center gap-2 px-3 mb-2">
                            <Command size={10} className="text-sidebar-foreground/20" />
                            <span className="text-[10px] font-bold text-sidebar-foreground/40 uppercase tracking-[0.2em]">Workspace Modules</span>
                        </div>
                        <nav className="space-y-0.5">
                            {moduleNav.map((item) => <NavItem key={item.path} item={item} />)}
                        </nav>
                    </div>

                    {/* Org Group */}
                    <div>
                        <div className="flex items-center gap-2 px-3 mb-2">
                            <Globe size={10} className="text-sidebar-foreground/20" />
                            <span className="text-[10px] font-bold text-sidebar-foreground/40 uppercase tracking-[0.2em]">Organization</span>
                        </div>
                        <nav className="space-y-0.5">
                            {orgNav.map((item) => <NavItem key={item.path} item={item} />)}
                        </nav>
                    </div>
                </div>
            </ScrollArea>

            {/* 4. Footer User Profile */}
            <div className="p-4 border-t border-sidebar-border bg-black/20">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors text-left group">
                            <div className="w-8 h-8 rounded-lg bg-sidebar-primary/20 flex items-center justify-center text-sidebar-primary ring-1 ring-inset ring-sidebar-primary/30 group-hover:ring-sidebar-primary/50 transition-all">
                                <span className="font-bold text-xs">{user?.full_name?.charAt(0) || 'U'}</span>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="text-xs font-semibold text-white truncate">{user?.full_name || 'User'}</p>
                                <p className="text-[10px] text-sidebar-foreground/40 truncate">Administrator</p>
                            </div>
                            <Settings size={14} className="text-sidebar-foreground/30 group-hover:text-sidebar-foreground/60" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-sidebar border-sidebar-border text-sidebar-foreground mb-2" align="start" side="right">
                        <DropdownMenuLabel className="text-xs">My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-sidebar-border" />
                        <NavLink to="/settings">
                            <DropdownMenuItem className="text-xs focus:bg-sidebar-accent focus:text-white cursor-pointer w-full">
                                Profile Settings
                            </DropdownMenuItem>
                        </NavLink>
                        <DropdownMenuItem
                            className="text-xs text-red-400 focus:text-red-400 focus:bg-red-900/20 cursor-pointer"
                            onClick={logout}
                        >
                            <LogOut className="mr-2 h-3 w-3" />
                            Sign Out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </aside>
    );
};

export default Sidebar;
