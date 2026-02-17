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
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">User Management</h1>
                    <p className="text-slate-500 mt-1">Manage your team, roles, and permissions across workspaces.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="bg-white hover:bg-slate-50">
                                <FileUp className="mr-2 h-4 w-4" />
                                Bulk Import
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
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
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    onClick={handleBulkUpload}
                                    disabled={!bulkFile || isBulkUploading}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    {isBulkUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}
                                    Upload & Import
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-all">
                        <UserPlus className="mr-2 h-4 w-4" />
                        Add User
                    </Button>
                </div>
            </div>

            <Tabs defaultValue="users" className="w-full">
                <TabsList className="bg-slate-100/50 p-1 mb-6 border border-slate-200">
                    <TabsTrigger value="users" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Users className="mr-2 h-4 w-4" />
                        Users
                    </TabsTrigger>
                    <TabsTrigger value="roles" className="data-[state=active]:bg-white data-[state=active]:shadow-sm">
                        <Shield className="mr-2 h-4 w-4" />
                        Roles & Permissions
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="users" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <Card className="border-slate-200/60 shadow-sm overflow-hidden bg-white/40 backdrop-blur-md">
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Workspace Access</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-64 text-center">
                                            <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
                                            <p className="mt-2 text-slate-400">Loading users...</p>
                                        </TableCell>
                                    </TableRow>
                                ) : users.map((user) => (
                                    <TableRow key={user.id} className="group hover:bg-slate-50/80 transition-all">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 bg-blue-100 border border-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-sm">
                                                    {user.full_name?.charAt(0)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-slate-900 leading-none">{user.full_name}</span>
                                                    <span className="text-xs text-slate-500 mt-1">{user.email}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="secondary" className="bg-slate-100 text-slate-700 hover:bg-slate-200 border-none px-2 rounded-md">
                                                {roles.find(r => r.id === user.role_id)?.name || 'Member'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`} />
                                                <span className="text-sm font-medium text-slate-600">{user.is_active ? 'Active' : 'Inactive'}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50 px-2 py-1 rounded">All Workspaces</span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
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
                        <Card className="lg:col-span-1 border-slate-200/60 shadow-sm bg-white/40 backdrop-blur-md">
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="text-lg">Roles</CardTitle>
                                    <CardDescription>Custom roles defined for your company.</CardDescription>
                                </div>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-blue-600 hover:bg-blue-50">
                                    <Plus className="h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-slate-100">
                                    {roles.map((role) => (
                                        <div key={role.id} className="p-4 hover:bg-slate-50/50 cursor-pointer group transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="p-1.5 bg-blue-50 rounded text-blue-600">
                                                    <ShieldCheck className="h-4 w-4" />
                                                </div>
                                                <span className="font-semibold text-slate-800 tracking-tight">{role.name}</span>
                                            </div>
                                            <Badge variant="outline" className="text-[10px] text-slate-400 font-bold border-slate-200">
                                                {role.permissions?.length || 0} Permissions
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="lg:col-span-2 border-slate-200/60 shadow-sm bg-white/40 backdrop-blur-md">
                            <CardHeader>
                                <CardTitle className="text-lg">Role Permissions</CardTitle>
                                <CardDescription>Configure granular access control for each role.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {permissions.map((perm) => (
                                            <div key={perm.id} className="flex items-start gap-3 p-3 rounded-lg border border-slate-200/60 bg-white shadow-sm">
                                                <div className="mt-0.5">
                                                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-blue-600 shadow-sm focus:ring-blue-500" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-slate-800 tracking-tight">{perm.name}</span>
                                                    <span className="text-xs text-slate-500 mt-0.5">{perm.description || "Grants access to " + perm.name}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end border-t border-slate-100 pt-6">
                                        <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20 px-8">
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
