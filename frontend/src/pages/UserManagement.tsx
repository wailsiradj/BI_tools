import React, { useEffect, useState } from 'react';
import { authApi, workspaceApi } from '../services/api';
import {
    Users, UserPlus, Shield, FileUp, MoreVertical,
    Trash2, Edit2, Loader2, ShieldCheck, Plus,
    Search, Filter, Check, X, Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';
import AccessDenied from '../components/AccessDenied';

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [roles, setRoles] = useState<any[]>([]);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasPermission, setHasPermission] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('users');

    // User Edit State
    const [isEditUserOpen, setIsEditUserOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<any>(null);
    const [isSavingUser, setIsSavingUser] = useState(false);
    const [userWorkspaces, setUserWorkspaces] = useState<any[]>([]);
    const [availableWorkspaces, setAvailableWorkspaces] = useState<any[]>([]);
    const [isProvisionUserOpen, setIsProvisionUserOpen] = useState(false);
    const [isProvisioning, setIsProvisioning] = useState(false);
    const [newUser, setNewUser] = useState({ full_name: '', email: '', password: '', role_id: '' });

    // Role Edit State
    const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
    const [editingRole, setEditingRole] = useState<any>(null); // null means "Create"
    const [roleName, setRoleName] = useState('');
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSavingRole, setIsSavingRole] = useState(false);

    // Bulk / Seeding State
    const [bulkFile, setBulkFile] = useState<File | null>(null);
    const [isBulkUploading, setIsBulkUploading] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        setHasPermission(true);
        try {
            const [usersRes, rolesRes, permissionsRes, workspacesRes] = await Promise.all([
                authApi.getUsers(),
                authApi.getRoles(),
                authApi.getPermissions(),
                workspaceApi.list()
            ]);
            setUsers(usersRes.data);
            setRoles(rolesRes.data);
            setPermissions(permissionsRes.data);
            setAvailableWorkspaces(workspacesRes.data);
        } catch (error: any) {
            if (error.response?.status === 403) {
                setHasPermission(false);
            } else {
                toast.error("Failed to fetch user management data");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleBulkUpload = async () => {
        if (!bulkFile) return;
        setIsBulkUploading(true);
        try {
            await authApi.bulkRegister(bulkFile);
            toast.success("Users imported successfully");
            fetchData();
            setBulkFile(null);
        } catch (error) {
            toast.error("Bulk upload failed");
        } finally {
            setIsBulkUploading(false);
        }
    };

    const handleSeedPermissions = async () => {
        setIsSeeding(true);
        try {
            await authApi.seedPermissions();
            toast.success("Standard permissions initialized");
            fetchData();
        } catch (error) {
            toast.error("Failed to seed permissions");
        } finally {
            setIsSeeding(false);
        }
    };

    // User CRUD
    const openEditUser = async (user: any) => {
        setEditingUser({
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role_id: user.role_id,
            is_active: user.is_active
        });
        setIsEditUserOpen(true);
        try {
            const res = await authApi.getUserWorkspaces(user.id);
            setUserWorkspaces(res.data);
        } catch (error) {
            toast.error("Failed to fetch user workspaces");
        }
    };

    const handleUpdateUser = async () => {
        if (!editingUser) return;
        setIsSavingUser(true);
        try {
            await Promise.all([
                authApi.updateUser(editingUser.id, {
                    full_name: editingUser.full_name,
                    role_id: editingUser.role_id,
                    is_active: editingUser.is_active
                }),
                authApi.assignUserWorkspaces(editingUser.id, userWorkspaces.map(uw => ({
                    workspace_id: uw.workspace_id,
                    role_id: uw.role_id
                })))
            ]);
            toast.success("User updated successfully");
            fetchData();
            setIsEditUserOpen(false);
        } catch (error) {
            toast.error("Failed to update user");
        } finally {
            setIsSavingUser(false);
        }
    };

    const handleProvisionUser = async () => {
        if (!newUser.email || !newUser.password || !newUser.role_id) {
            return toast.error("Please fill in all required fields");
        }
        setIsProvisioning(true);
        try {
            await authApi.createUser(newUser);
            toast.success("User provisioned successfully");
            fetchData();
            setIsProvisionUserOpen(false);
            setNewUser({ full_name: '', email: '', password: '', role_id: '' });
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Failed to provision user");
        } finally {
            setIsProvisioning(false);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
        try {
            await authApi.deleteUser(userId);
            toast.success("User deleted successfully");
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Failed to delete user");
        }
    };

    // Role CRUD
    const openRoleDialog = (role?: any) => {
        if (role) {
            setEditingRole(role);
            setRoleName(role.name);
            setSelectedPermissions(role.permissions.map((p: any) => p.id));
        } else {
            setEditingRole(null);
            setRoleName('');
            setSelectedPermissions([]);
        }
        setIsRoleDialogOpen(true);
    };

    const handleSaveRole = async () => {
        if (!roleName) return toast.error("Role name is required");
        setIsSavingRole(true);
        try {
            if (editingRole) {
                await authApi.updateRole(editingRole.id, {
                    name: roleName,
                    permission_ids: selectedPermissions
                });
                toast.success("Role updated successfully");
            } else {
                await authApi.createRole({
                    name: roleName,
                    permission_ids: selectedPermissions
                });
                toast.success("Role created successfully");
            }
            fetchData();
            setIsRoleDialogOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Failed to save role");
        } finally {
            setIsSavingRole(false);
        }
    };

    const handleDeleteRole = async (roleId: string) => {
        if (!confirm("Are you sure you want to delete this role?")) return;
        try {
            await authApi.deleteRole(roleId);
            toast.success("Role deleted successfully");
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.detail || "Failed to delete role");
        }
    };

    const togglePermission = (permId: string) => {
        setSelectedPermissions(prev =>
            prev.includes(permId) ? prev.filter(id => id !== permId) : [...prev, permId]
        );
    };

    const filteredUsers = users.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!hasPermission) {
        return (
            <AccessDenied
                title="System Administration"
                message="You do not have permission to manage users and roles. Contact your organization administrator to request access."
            />
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200 pb-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-zinc-900 font-display">Identity & Access</h1>
                    <p className="text-zinc-500 mt-1.5 text-sm font-medium">Manage organization members, define roles, and audit permissions.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        className="bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 shadow-sm rounded-xl px-5"
                        onClick={handleSeedPermissions}
                        disabled={isSeeding}
                    >
                        {isSeeding ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                        Seed Permissions
                    </Button>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 shadow-sm rounded-xl px-5">
                                <FileUp className="mr-2 h-4 w-4" />
                                Bulk Import
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white border-zinc-200 rounded-3xl sm:max-w-md shadow-2xl">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-black">Bulk User Import</DialogTitle>
                                <DialogDescription className="text-zinc-500 font-medium">
                                    Upload a CSV or Excel file to provision multiple accounts at once.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6 space-y-4">
                                <div className="p-8 border-2 border-dashed border-zinc-200 rounded-2xl bg-zinc-50 flex flex-col items-center justify-center text-center group hover:border-zinc-300 transition-colors cursor-pointer relative overflow-hidden">
                                    <FileUp className="h-10 w-10 text-zinc-400 mb-3 group-hover:scale-110 transition-transform" />
                                    <p className="text-sm font-bold text-zinc-600">Click to select file</p>
                                    <p className="text-xs text-zinc-400 mt-1">Maximum size 10MB (CSV, XLS, XLSX)</p>
                                    <input
                                        type="file"
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                        accept=".csv,.xlsx,.xls"
                                        onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                                    />
                                    {bulkFile && (
                                        <div className="mt-4 px-3 py-1 bg-zinc-900 text-white text-[10px] font-bold rounded-full animate-in zoom-in-50">
                                            {bulkFile.name}
                                        </div>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-1">Required Columns</p>
                                    <div className="flex flex-wrap gap-2">
                                        {['email', 'full_name', 'role_name'].map(v => (
                                            <span key={v} className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold rounded-md border border-zinc-200">{v}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleBulkUpload}
                                    disabled={!bulkFile || isBulkUploading}
                                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-11 shadow-lg shadow-zinc-900/10"
                                >
                                    {isBulkUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                                    Process Import
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Dialog open={isProvisionUserOpen} onOpenChange={setIsProvisionUserOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg shadow-zinc-900/20 rounded-xl px-6 h-11 font-bold active:scale-95 transition-all">
                                <Plus className="mr-2 h-5 w-5" />
                                Provision User
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white border-zinc-200 rounded-3xl sm:max-w-md shadow-2xl p-8">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-black">Provision New User</DialogTitle>
                                <DialogDescription className="text-zinc-500 font-medium">
                                    Manually create a system account with specific access.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-6 space-y-4">
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Full Name</Label>
                                    <Input
                                        placeholder="John Doe"
                                        value={newUser.full_name}
                                        onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                                        className="h-11 bg-zinc-50 border-zinc-200 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Email Address</Label>
                                    <Input
                                        type="email"
                                        placeholder="john@example.com"
                                        value={newUser.email}
                                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                                        className="h-11 bg-zinc-50 border-zinc-200 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Temporal Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        value={newUser.password}
                                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                                        className="h-11 bg-zinc-50 border-zinc-200 rounded-xl"
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Global Permissions Role</Label>
                                    <select
                                        className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 text-sm font-bold focus:bg-white outline-none focus:ring-2 focus:ring-zinc-900/10 transition-all cursor-pointer appearance-none"
                                        value={newUser.role_id}
                                        onChange={(e) => setNewUser({ ...newUser, role_id: e.target.value })}
                                    >
                                        <option value="">Select Role</option>
                                        {roles.map(role => (
                                            <option key={role.id} value={role.id}>{role.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleProvisionUser}
                                    disabled={isProvisioning}
                                    className="w-full bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl h-11 shadow-lg"
                                >
                                    {isProvisioning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                    Create Account
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Tabs defaultValue="users" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-zinc-100/80 p-1.5 mb-8 border border-zinc-200 text-zinc-500 rounded-2xl w-fit">
                    <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-md rounded-xl px-6 h-10 font-bold transition-all">
                        <Users className="mr-2 h-4 w-4" />
                        Members ({users.length})
                    </TabsTrigger>
                    <TabsTrigger value="roles" className="data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-md rounded-xl px-6 h-10 font-bold transition-all">
                        <Shield className="mr-2 h-4 w-4" />
                        Roles & RBAC
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                        <div className="relative group flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                            <Input
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-11 h-11 bg-white border-zinc-200 rounded-xl focus:ring-2 focus:ring-zinc-900/10 transition-all font-medium"
                            />
                        </div>
                        <Button variant="outline" className="h-11 bg-white border-zinc-200 rounded-xl px-6 font-semibold text-zinc-600">
                            <Filter className="mr-2 h-4 w-4" /> Filters
                        </Button>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Member</TableHead>
                                <TableHead>Permissions Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-64 text-center">
                                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-300" />
                                        <p className="mt-4 text-zinc-500 font-medium">Retrieving organization directory...</p>
                                    </TableCell>
                                </TableRow>
                            ) : filteredUsers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-64 text-center text-zinc-500 font-medium">
                                        No members found matching your search.
                                    </TableCell>
                                </TableRow>
                            ) : filteredUsers.map((user) => (
                                <TableRow key={user.id} className="group transition-colors">
                                    <TableCell>
                                        <div className="flex items-center gap-4 py-1">
                                            <div className="w-10 h-10 bg-zinc-100 border border-zinc-200 rounded-xl flex items-center justify-center text-zinc-900 font-black text-sm shadow-sm">
                                                {user.full_name?.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-zinc-900 tracking-tight leading-tight">{user.full_name}</span>
                                                <span className="text-xs font-medium text-zinc-500 mt-1">{user.email}</span>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="bg-zinc-50/50 text-zinc-700 border-zinc-200 px-3 py-1 rounded-lg font-bold text-[10px] tracking-wide uppercase">
                                            {roles.find(r => r.id === user.role_id)?.name || 'Member'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-zinc-300'}`} />
                                            <span className={`text-xs font-bold ${user.is_active ? 'text-zinc-700' : 'text-zinc-400'}`}>
                                                {user.is_active ? 'ACTIVE' : 'INACTIVE'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-9 w-9 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-xl transition-all">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-48 p-1.5 bg-white border-zinc-200 rounded-2xl shadow-xl">
                                                <DropdownMenuLabel className="px-3 py-2 text-xs font-black text-zinc-400 uppercase tracking-widest">Management</DropdownMenuLabel>
                                                <DropdownMenuItem
                                                    onClick={() => openEditUser(user)}
                                                    className="flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-xl cursor-pointer hover:bg-zinc-50 focus:bg-zinc-50 outline-none"
                                                >
                                                    <Edit2 className="h-4 w-4" /> Update Access
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator className="my-1 border-zinc-100" />
                                                <DropdownMenuItem
                                                    onClick={() => handleDeleteUser(user.id)}
                                                    className="flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-xl cursor-pointer text-red-600 hover:bg-red-50 focus:bg-red-50 outline-none"
                                                >
                                                    <Trash2 className="h-4 w-4" /> Terminate Access
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TabsContent>

                <TabsContent value="roles" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        {/* Left Sidebar: Role List */}
                        <div className="lg:col-span-4 space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest px-1">Defined Roles</h3>
                                <Button
                                    size="sm"
                                    onClick={() => openRoleDialog()}
                                    className="h-8 w-8 bg-zinc-900 text-white rounded-lg p-0 hover:bg-zinc-800"
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                            <div className="space-y-3">
                                {roles.length === 0 ? (
                                    <div className="p-12 border-2 border-dashed border-zinc-200 rounded-2xl text-center text-zinc-400 font-medium bg-zinc-50/50">
                                        No custom roles created.
                                    </div>
                                ) : roles.map((role) => (
                                    <div
                                        key={role.id}
                                        onClick={() => openRoleDialog(role)}
                                        className={`p-4 border group cursor-pointer transition-all duration-300 relative overflow-hidden flex items-center justify-between rounded-2xl ${editingRole?.id === role.id
                                            ? 'bg-zinc-950 text-white border-zinc-900 shadow-xl scale-[1.02]'
                                            : 'bg-white border-zinc-200 hover:border-zinc-400 shadow-sm'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4 relative z-10">
                                            <div className={`p-2.5 rounded-xl transition-colors duration-300 ${editingRole?.id === role.id ? 'bg-white/10 text-white' : 'bg-zinc-100 text-zinc-900'
                                                }`}>
                                                <ShieldCheck className="h-4.5 w-4.5" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold tracking-tight">{role.name}</span>
                                                <span className={`text-[10px] font-bold tracking-widest uppercase mt-0.5 ${editingRole?.id === role.id ? 'text-zinc-500' : 'text-zinc-400'
                                                    }`}>
                                                    {role.permissions?.length || 0} PERMISSIONS
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleDeleteRole(role.id); }}
                                            className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Section: Permission Editor (Placeholder or direct integration) */}
                        <div className="lg:col-span-8">
                            <Card className="border-zinc-200 shadow-xl shadow-zinc-200/50 bg-white rounded-3xl overflow-hidden ring-1 ring-zinc-200">
                                <CardHeader className="border-b border-zinc-100 p-8 bg-zinc-50/30">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1.5">
                                            <CardTitle className="text-xl font-black tracking-tight text-zinc-900">
                                                {editingRole ? `Editing: ${editingRole.name}` : 'Role Configuration'}
                                            </CardTitle>
                                            <CardDescription className="text-zinc-500 font-medium">
                                                Configure granular feature access and data visibility for this role.
                                            </CardDescription>
                                        </div>
                                        {editingRole && (
                                            <div className="p-3 bg-zinc-900 rounded-2xl">
                                                <ShieldCheck className="h-6 w-6 text-white" />
                                            </div>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="p-8">
                                    {editingRole || isRoleDialogOpen ? (
                                        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                                            <div className="space-y-3">
                                                <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Role Identifier</Label>
                                                <Input
                                                    value={roleName}
                                                    onChange={(e) => setRoleName(e.target.value)}
                                                    placeholder="e.g. Data Analyst, Security Auditor"
                                                    className="h-12 bg-white border-zinc-200 text-lg font-bold rounded-xl focus:ring-4 focus:ring-zinc-900/5 transition-all"
                                                />
                                            </div>

                                            <div className="space-y-4">
                                                <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Permissions Matrix</Label>
                                                <div className="border border-zinc-200 rounded-2xl overflow-hidden bg-white shadow-sm">
                                                    <table className="w-full text-left border-collapse">
                                                        <thead>
                                                            <tr className="bg-zinc-50/50 border-b border-zinc-100">
                                                                <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">Module / Resource</th>
                                                                <th className="px-4 py-4 text-center text-[10px] font-black text-zinc-400 uppercase tracking-widest">Read</th>
                                                                <th className="px-4 py-4 text-center text-[10px] font-black text-zinc-400 uppercase tracking-widest">Write</th>
                                                                <th className="px-4 py-4 text-center text-[10px] font-black text-zinc-400 uppercase tracking-widest">Manage</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-zinc-100">
                                                            {[
                                                                { group: 'System', items: ['user', 'role', 'company'] },
                                                                { group: 'Workspace', items: ['workspace', 'file'] },
                                                                { group: 'Data Layer', items: ['datasource', 'pipeline'] },
                                                                { group: 'Content', items: ['dataset', 'visualization', 'dashboard'] }
                                                            ].map((category) => (
                                                                <React.Fragment key={category.group}>
                                                                    <tr className="bg-zinc-50/30">
                                                                        <td colSpan={4} className="px-6 py-2 text-[10px] font-black text-zinc-400 uppercase tracking-widest border-y border-zinc-100 italic">
                                                                            {category.group}
                                                                        </td>
                                                                    </tr>
                                                                    {category.items.map((resource) => (
                                                                        <tr key={resource} className="hover:bg-zinc-50/50 transition-colors">
                                                                            <td className="px-6 py-4">
                                                                                <div className="flex flex-col">
                                                                                    <span className="text-sm font-bold text-zinc-900 capitalize">{resource}</span>
                                                                                    <span className="text-[10px] text-zinc-400 font-medium tracking-tight">Access control for {resource} resources</span>
                                                                                </div>
                                                                            </td>
                                                                            {['read', 'write', 'manage'].map((action) => {
                                                                                const permName = `${resource}:${action}`;
                                                                                const perm = permissions.find(p => p.name === permName);
                                                                                if (!perm) return <td key={action} className="px-4 py-4 text-center" />;

                                                                                const isSelected = selectedPermissions.includes(perm.id);
                                                                                return (
                                                                                    <td key={action} className="px-4 py-4 text-center">
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => togglePermission(perm.id)}
                                                                                            className={`w-6 h-6 mx-auto rounded-lg border transition-all flex items-center justify-center ${isSelected
                                                                                                ? 'bg-zinc-900 border-zinc-900 text-white shadow-md'
                                                                                                : 'bg-white border-zinc-200 hover:border-zinc-300'
                                                                                                }`}
                                                                                        >
                                                                                            {isSelected && <Check className="h-4 w-4" />}
                                                                                        </button>
                                                                                    </td>
                                                                                );
                                                                            })}
                                                                        </tr>
                                                                    ))}
                                                                </React.Fragment>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>

                                            <div className="flex justify-end gap-3 pt-8 border-t border-zinc-100">
                                                <Button
                                                    variant="ghost"
                                                    className="h-12 px-6 rounded-xl font-bold text-zinc-500"
                                                    onClick={() => setIsRoleDialogOpen(false)}
                                                >
                                                    Discard
                                                </Button>
                                                <Button
                                                    className="h-12 px-10 bg-zinc-900 hover:bg-zinc-800 text-white shadow-xl shadow-zinc-900/10 rounded-xl font-bold active:scale-95 transition-all"
                                                    onClick={handleSaveRole}
                                                    disabled={isSavingRole}
                                                >
                                                    {isSavingRole ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <ShieldCheck className="h-4 w-4 mr-2" />}
                                                    {editingRole ? 'Update Role' : 'Create Role'}
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-96 flex flex-col items-center justify-center text-center space-y-4 text-zinc-400 max-w-sm mx-auto p-12 animate-in zoom-in-95">
                                            <div className="w-16 h-16 bg-zinc-50 rounded-3xl flex items-center justify-center mb-2 border border-zinc-100 shadow-inner">
                                                <Shield className="h-8 w-8 opacity-20" />
                                            </div>
                                            <h4 className="text-zinc-900 font-black text-lg">No Role Selected</h4>
                                            <p className="text-sm font-medium">Select a role from the left or create a new one to manage its permissions and system access levels.</p>
                                            <Button
                                                variant="outline"
                                                className="mt-4 border-zinc-200 rounded-xl"
                                                onClick={() => openRoleDialog()}
                                            >
                                                <Plus className="h-4 w-4 mr-2" />
                                                Create First Role
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Edit User Dialog */}
            <Dialog open={isEditUserOpen} onOpenChange={setIsEditUserOpen}>
                <DialogContent className="bg-white border-zinc-200 rounded-3xl sm:max-w-md shadow-2xl overflow-hidden p-0">
                    <div className="bg-zinc-950 p-8 text-white relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 backdrop-blur-md">
                                <Users className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-xl font-black text-white">User Profile</DialogTitle>
                                <DialogDescription className="text-zinc-400 text-xs font-medium">Provisioning and access control</DialogDescription>
                            </div>
                        </div>
                    </div>
                    <div className="p-8 space-y-6 bg-white">
                        <Tabs defaultValue="profile" className="w-full">
                            <TabsList className="bg-zinc-50 p-1 mb-6 border border-zinc-100 rounded-xl w-full">
                                <TabsTrigger value="profile" className="flex-1 rounded-lg font-bold text-xs py-2 uppercase tracking-wide">Account Profile</TabsTrigger>
                                <TabsTrigger value="workspaces" className="flex-1 rounded-lg font-bold text-xs py-2 uppercase tracking-wide">Workspace Registry</TabsTrigger>
                            </TabsList>

                            <TabsContent value="profile" className="space-y-5">
                                <div className="space-y-1.5 group">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Full Name</Label>
                                    <Input
                                        className="h-11 bg-zinc-50 border-zinc-200 rounded-xl focus:bg-white transition-all font-bold"
                                        value={editingUser?.full_name || ''}
                                        onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Global Permissions Role</Label>
                                    <select
                                        className="w-full h-11 bg-zinc-50 border border-zinc-200 rounded-xl px-4 text-sm font-bold focus:bg-white outline-none focus:ring-2 focus:ring-zinc-900/10 transition-all cursor-pointer appearance-none"
                                        value={editingUser?.role_id || ''}
                                        onChange={(e) => setEditingUser({ ...editingUser, role_id: e.target.value })}
                                    >
                                        <option value="">Select Role</option>
                                        {roles.map(role => (
                                            <option key={role.id} value={role.id}>{role.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-zinc-50 ring-1 ring-zinc-100 rounded-2xl">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-zinc-800">Account Access</span>
                                        <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Status: {editingUser?.is_active ? 'Active' : 'Suspended'}</span>
                                    </div>
                                    <button
                                        onClick={() => setEditingUser({ ...editingUser, is_active: !editingUser.is_active })}
                                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-300 focus:outline-none ${editingUser?.is_active ? 'bg-zinc-900' : 'bg-zinc-300'
                                            }`}
                                    >
                                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-300 ${editingUser?.is_active ? 'translate-x-6' : 'translate-x-1'
                                            }`} />
                                    </button>
                                </div>
                            </TabsContent>

                            <TabsContent value="workspaces" className="space-y-4 pb-2">
                                <div className="space-y-3">
                                    <Label className="text-xs font-black text-zinc-400 uppercase tracking-widest px-1">Assigned Workspaces</Label>
                                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                                        {availableWorkspaces.map(ws => {
                                            const assignment = userWorkspaces.find(uw => uw.workspace_id === ws.id);
                                            return (
                                                <div key={ws.id} className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-100 rounded-xl hover:bg-white hover:border-zinc-200 transition-all">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px] ${assignment ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-400'}`}>
                                                            {ws.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className={`text-sm font-bold ${assignment ? 'text-zinc-900' : 'text-zinc-400'}`}>{ws.name}</span>
                                                    </div>
                                                    <select
                                                        className={`h-8 bg-transparent border-none text-[10px] font-black uppercase tracking-widest focus:ring-0 cursor-pointer ${assignment ? 'text-zinc-900' : 'text-zinc-300'}`}
                                                        value={assignment?.role_id || ''}
                                                        onChange={(e) => {
                                                            const newRoleId = e.target.value;
                                                            if (!newRoleId) {
                                                                setUserWorkspaces(prev => prev.filter(uw => uw.workspace_id !== ws.id));
                                                            } else {
                                                                setUserWorkspaces(prev => {
                                                                    const existing = prev.find(uw => uw.workspace_id === ws.id);
                                                                    if (existing) {
                                                                        return prev.map(uw => uw.workspace_id === ws.id ? { ...uw, role_id: newRoleId } : uw);
                                                                    }
                                                                    return [...prev, { workspace_id: ws.id, role_id: newRoleId }];
                                                                });
                                                            }
                                                        }}
                                                    >
                                                        <option value="">NO ACCESS</option>
                                                        {roles.map(role => (
                                                            <option key={role.id} value={role.id}>{role.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </TabsContent>
                        </Tabs>
                        <div className="pt-4 flex gap-3">
                            <Button
                                variant="ghost"
                                className="flex-1 h-12 rounded-xl font-bold text-zinc-500"
                                onClick={() => setIsEditUserOpen(false)}
                            >
                                Discard
                            </Button>
                            <Button
                                className="flex-[2] h-12 bg-zinc-900 hover:bg-zinc-800 text-white shadow-xl shadow-zinc-900/10 rounded-xl font-bold active:scale-95 transition-all"
                                onClick={handleUpdateUser}
                                disabled={isSavingUser}
                            >
                                {isSavingUser ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-2" />}
                                Update Account
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default UserManagement;
