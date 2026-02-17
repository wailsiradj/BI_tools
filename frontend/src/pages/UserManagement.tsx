import React, { useEffect, useState } from 'react';
import { authApi } from '../services/api';
import {
    Users, UserPlus, Shield, Key, FileUp, MoreVertical,
    Trash2, Edit2, CheckCircle2, AlertCircle, Loader2,
    ShieldCheck, UserCheck, ShieldAlert, Plus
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
import { toast } from 'sonner';

const UserManagement = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [roles, setRoles] = useState<any[]>([]);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [bulkFile, setBulkFile] = useState<File | null>(null);
    const [isBulkUploading, setIsBulkUploading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, rolesRes, permissionsRes] = await Promise.all([
                authApi.getUsers(),
                authApi.getRoles(),
                authApi.getPermissions()
            ]);
            setUsers(usersRes.data);
            setRoles(rolesRes.data);
            setPermissions(permissionsRes.data);
        } catch (error) {
            toast.error("Failed to fetch user management data");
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

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-zinc-900 font-display">User Management</h1>
                    <p className="text-zinc-500 mt-1">Manage your team, roles, and permissions across workspaces.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="bg-white hover:bg-zinc-50 border-zinc-200">
                                <FileUp className="mr-2 h-4 w-4" />
                                Bulk Import
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-white border-zinc-200">
                            <DialogHeader>
                                <DialogTitle>Bulk User Import</DialogTitle>
                                <DialogDescription>
                                    Upload a CSV or Excel file with user details.
                                    Expected columns: email, full_name, role_name.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-4">
                                <div className="grid w-full items-center gap-1.5">
                                    <Label htmlFor="csv-file">File</Label>
                                    <Input
                                        id="csv-file"
                                        type="file"
                                        accept=".csv,.xlsx,.xls"
                                        onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                                        className="border-zinc-200"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleBulkUpload}
                                    disabled={!bulkFile || isBulkUploading}
                                    className="bg-zinc-900 hover:bg-zinc-800 text-white"
                                >
                                    {isBulkUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}
                                    Upload & Import
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Button className="bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg shadow-zinc-900/10 active:scale-95 transition-all">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Add User
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="users" className="w-full">
                <TabsList className="bg-zinc-100/50 p-1 mb-6 border border-zinc-200 text-zinc-500">
                    <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm">
                        <Users className="mr-2 h-4 w-4" />
                        Users
                    </TabsTrigger>
                    <TabsTrigger value="roles" className="data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm">
                        <Shield className="mr-2 h-4 w-4" />
                        Roles & Permissions
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <Card className="border-zinc-200 shadow-sm overflow-hidden bg-white/40 backdrop-blur-md">
                        <Table>
                            <TableHeader className="bg-zinc-50/50">
                                <TableRow>
                                    <TableHead className="text-zinc-500 font-semibold">User</TableHead>
                                    <TableHead className="text-zinc-500 font-semibold">Role</TableHead>
                                    <TableHead className="text-zinc-500 font-semibold">Status</TableHead>
                                    <TableHead className="text-zinc-500 font-semibold">Workspace Access</TableHead>
                                    <TableHead className="text-right text-zinc-500 font-semibold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-zinc-900" />
                                            <p className="mt-2 text-zinc-400">Loading users...</p>
                                        </TableCell>
                                    </TableRow>
                                ) : users.map((user) => (
                                    <TableRow key={user.id} className="group hover:bg-zinc-50/80 transition-all border-zinc-100">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-zinc-100 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-900 font-bold text-sm">
                                                    {user.full_name?.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-zinc-900 leading-none">{user.full_name}</span>
                                                    <span className="text-xs text-zinc-500 mt-1">{user.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border-none px-2 rounded-md font-medium">
                                                {roles.find(r => r.id === user.role_id)?.name || 'Member'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]' : 'bg-zinc-300'}`} />
                                                <span className="text-sm font-medium text-zinc-600">{user.is_active ? 'Active' : 'Inactive'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider bg-zinc-50 px-2 py-1 rounded">All Workspaces</span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Card>
                </TabsContent>

                <TabsContent value="roles" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div className="grid lg:grid-cols-3 gap-6">
                        <Card className="lg:col-span-1 border-zinc-200 shadow-sm bg-white/40 backdrop-blur-md">
                            <CardHeader className="flex flex-row items-center justify-between border-b border-zinc-100 pb-4">
                                <div className="space-y-1">
                                    <CardTitle className="text-lg font-bold text-zinc-900">Roles</CardTitle>
                                    <CardDescription className="text-zinc-500">Custom roles defined for your company.</CardDescription>
                                </div>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-zinc-600 hover:bg-zinc-100">
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-zinc-100">
                                    {roles.map((role) => (
                                        <div key={role.id} className="p-4 hover:bg-zinc-50/50 cursor-pointer group transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-1.5 bg-zinc-100 rounded text-zinc-900 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                                                    <ShieldCheck className="h-4 w-4" />
                                                </div>
                                                <span className="font-semibold text-zinc-800 tracking-tight">{role.name}</span>
                                            </div>
                                            <Badge variant="outline" className="text-[10px] text-zinc-400 font-bold border-zinc-200 group-hover:border-zinc-300">
                                                {role.permissions?.length || 0} Permissions
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-2 border-zinc-200 shadow-sm bg-white/40 backdrop-blur-md">
                            <CardHeader className="border-b border-zinc-100 pb-4">
                                <CardTitle className="text-lg font-bold text-zinc-900">Role Permissions</CardTitle>
                                <CardDescription className="text-zinc-500">Configure granular access control for each role.</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {permissions.map((perm) => (
                                            <div key={perm.id} className="flex items-start gap-3 p-3 rounded-lg border border-zinc-200 bg-white shadow-sm hover:border-zinc-300 transition-colors">
                                                <div className="mt-0.5">
                                                    <input type="checkbox" className="w-4 h-4 rounded border-zinc-300 text-zinc-900 bg-white shadow-sm focus:ring-zinc-900 focus:ring-offset-0" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-zinc-800 tracking-tight">{perm.name}</span>
                                                    <span className="text-xs text-zinc-500 mt-0.5">{perm.description || "Grants access to " + perm.name}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end border-t border-zinc-100 pt-6">
                                        <Button className="bg-zinc-900 hover:bg-zinc-800 text-white shadow-lg shadow-zinc-900/10 px-8 font-bold">
                                            Save Changes
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default UserManagement;
