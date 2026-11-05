import DeleteUserButton from "@/components/delete-user-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { create as usersCreate, index as usersIndex } from "@/routes/users";
import { Head, Link, router, usePage } from "@inertiajs/react";
import { useState } from "react";

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
};

type PaginatedUsers = {
    data: User[];
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
    total: number;
    per_page: number;
};

interface Props {
    users: PaginatedUsers;
    filters: {
        search: string | null;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
}

export default function Index({ users, filters, flash }: Props) {
    const [search, setSearch] = useState(filters.search ?? "");
    const pageProps = usePage<{ flash?: { success?: string; error?: string } }>().props;
    const errorMessage = flash?.error || pageProps.flash?.error;

    const visitPage = (url: string | null) => {
        if (!url) return;
        router.visit(url, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    return (
        <>
            <Head title="User Management" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div>
                    <div className="my-4">
                        <h1 className="text-2xl font-bold">Daftar User</h1>
                    </div>
                    <div className="my-4">
                        <p>Total User: {users.total}</p>
                    </div>

                    {errorMessage && (
                        <div className="mb-4 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                            {errorMessage}
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-4">
                        <Input
                            className="w-full max-w-sm"
                            value={search}
                            placeholder="Cari User..."
                            onChange={(event) => {
                                const value = event.target.value;
                                setSearch(value);
                                router.get(
                                    usersIndex().url,
                                    { search: value },
                                    { preserveState: true, replace: true }
                                );
                            }}
                        />

                        <Button
                            render={<Link href={usersCreate().url} />}
                            nativeButton={false}
                        >
                            Tambah User
                        </Button>
                    </div>

                    <Table className="mt-4">
                        <TableHeader>
                            <TableRow>
                                <TableHead>No</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.data.length > 0 ? (
                                users.data.map((user, index) => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            {(users.current_page - 1) * users.per_page + index + 1}
                                        </TableCell>
                                        <TableCell>{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">
                                                {user.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    render={<Link href={`/users/${user.id}/edit`} />}
                                                    nativeButton={false}
                                                >
                                                    Edit
                                                </Button>

                                                <DeleteUserButton
                                                    userId={user.id}
                                                    userName={user.name}
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="h-24 text-center text-muted-foreground"
                                    >
                                        User tidak ditemukan.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex items-center justify-between gap-4 border-t pt-4">
                        <p className="text-sm text-muted-foreground">
                            Halaman {users.current_page} dari {users.last_page}
                        </p>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!users.prev_page_url}
                                onClick={() => visitPage(users.prev_page_url)}
                            >
                                Previous
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={!users.next_page_url}
                                onClick={() => visitPage(users.next_page_url)}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: "User Management",
            href: usersIndex().url,
        },
    ],
};
