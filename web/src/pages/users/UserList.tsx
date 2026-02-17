import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronLeft, ChevronRight, UserPlus, Mail } from "lucide-react";
import { useAuth } from "@/hooks/AuthProvider";

export default function UserList() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ totalPages: 1 });
    const [roleFilter, setRoleFilter] = useState("");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/search/users?page=${page}&search=${search}&role=${roleFilter}`);
            setUsers(data.data);
            setPagination(data.pagination);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [page, search, roleFilter]);

    return (
        <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">People Management</h2>
                    <p className="text-muted-foreground">
                        View and manage students, teachers, and parents.
                    </p>
                </div>
                {currentUser?.role === 'admin' && (
                    <Button className="gap-2">
                        <UserPlus className="h-4 w-4" /> Add User
                    </Button>
                )}
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or email..."
                                className="pl-8"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant={roleFilter === "" ? "default" : "outline"}
                                onClick={() => setRoleFilter("")}
                                size="sm"
                            >
                                All
                            </Button>
                            <Button
                                variant={roleFilter === "student" ? "default" : "outline"}
                                onClick={() => setRoleFilter("student")}
                                size="sm"
                            >
                                Students
                            </Button>
                            <Button
                                variant={roleFilter === "teacher" ? "default" : "outline"}
                                onClick={() => setRoleFilter("teacher")}
                                size="sm"
                            >
                                Teachers
                            </Button>
                            <Button
                                variant={roleFilter === "parent" ? "default" : "outline"}
                                onClick={() => setRoleFilter("parent")}
                                size="sm"
                            >
                                Parents
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Joined</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">
                                        Loading users...
                                    </TableCell>
                                </TableRow>
                            ) : users.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8">
                                        No users found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((u: any) => (
                                    <TableRow key={u._id}>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="font-medium">
                                                    {u.firstName} {u.lastName}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {u.email}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="capitalize">{u.role}</span>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {u.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" className="gap-2">
                                                <Mail className="h-4 w-4" /> Email
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    <div className="mt-4 flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Page {page} of {pagination.totalPages}
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(page - 1)}
                                disabled={page <= 1}
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPage(page + 1)}
                                disabled={page >= pagination.totalPages}
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
