/* eslint-disable no-unused-vars */
// pages/Users/Users.jsx
import React, { useState, useMemo, useEffect } from "react";
import {
    FiPlus,
    FiEye,
    FiEdit,
    FiTrash2,
    FiMail,
    FiPhone,
    FiMapPin,
} from "react-icons/fi";
import UsersTable from "../components/Users/UsersTable";
import TableFilters from "../components/Users/TableFilters";
import { useGetUsers } from "../api/internal";

const Users = () => {
    const [users, setUsers] = useState([]);
    const { getUsers, error, loading } = useGetUsers();

    useEffect(() => {
        (async () => {
            try {
                const data = await getUsers();
                if (data.success && Array.isArray(data.users)) {
                    setUsers(data.users);
                }
            } catch (err) {
                console.error("Failed to fetch users:", err);
            }
        })();
    }, [getUsers]);

    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesSearch =
                user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.phone && user.phone.includes(searchTerm));

            const matchesRole = roleFilter === "all" || user.role === roleFilter;
            const matchesStatus = statusFilter === "all" || user.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    // Safe Avatar Component with Cloudinary + Fallback
    const UserAvatar = ({ avatar, name }) => {
        const [imgSrc, setImgSrc] = useState("");

        useEffect(() => {
            if (avatar && typeof avatar === "string" && avatar.includes("cloudinary")) {
                setImgSrc(avatar);
            } else {
                // Fallback: Generate avatar from name
                setImgSrc(
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=3B82F6&color=fff&size=40&bold=true`
                );
            }
        }, [avatar, name]);

        return (
            <img
                src={imgSrc}
                alt={name || "User"}
                className="h-10 w-10 rounded-full object-cover border border-gray-200"
                onError={() => {
                    setImgSrc(
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=3B82F6&color=fff&size=40&bold=true`
                    );
                }}
                loading="lazy"
            />
        );
    };

    const columns = useMemo(
        () => [
            {
                accessorKey: "avatar",
                header: "Avatar",
                size: 80,
                cell: ({ row }) => (
                    <UserAvatar
                        avatar={row.original.avatar}
                        name={row.original.name}
                    />
                ),
            },
            {
                accessorKey: "name",
                header: "Name",
                size: 200,
                cell: ({ row }) => (
                    <div className="whitespace-nowrap">
                        <p className="font-medium text-gray-900">{row.original.name || "-"}</p>
                        <p className="text-xs text-gray-500">
                            {row.original.role === "admin" ? "Administrator" : "Customer"}
                        </p>
                    </div>
                ),
            },
            {
                accessorKey: "contact",
                header: "Contact",
                cell: ({ row }) => (
                    <div className="flex flex-col text-sm">
                        <span className="flex items-center text-gray-900">
                            <FiMail className="w-4 h-4 mr-2 text-gray-400" />
                            {row.original.email || "-"}
                        </span>
                        {row.original.phone && (
                            <span className="flex items-center text-gray-500 mt-1">
                                <FiPhone className="w-4 h-4 mr-2 text-gray-400" />
                                {row.original.phone}
                            </span>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: "address",
                header: "Address",
                cell: ({ row }) => {
                    const addr = row.original.address;
                    if (!addr || (!addr.city && !addr.country)) return <span className="text-gray-400">-</span>;
                    return (
                        <div className="flex items-center text-sm text-gray-600">
                            <FiMapPin className="w-4 h-4 mr-1 text-gray-400 flex-shrink-0" />
                            <span className="truncate">
                                {addr.city}{addr.city && addr.country ? ", " : ""}{addr.country}
                            </span>
                        </div>
                    );
                },
            },
            {
                accessorKey: "role",
                header: "Role",
                cell: ({ row }) => (
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        row.original.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                    }`}>
                        {row.original.role || "user"}
                    </span>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ row }) => (
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        row.original.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                    }`}>
                        {row.original.status || "inactive"}
                    </span>
                ),
            },
            {
                accessorKey: "orders",
                header: "Orders",
                cell: ({ row }) => (
                    <span className="font-medium">
                        {row.original.orders ? row.original.orders.length : 0}
                    </span>
                ),
            },
            {
                id: "actions",
                header: "Actions",
                cell: ({ row }) => (
                    <div className="flex items-center space-x-2">
                        <button
                            className="p-2 hover:bg-blue-50 rounded transition-colors"
                            title="View"
                            onClick={() => console.log("View", row.original._id)}
                        >
                            <FiEye className="w-4 h-4 text-gray-600 hover:text-blue-600" />
                        </button>
                        <button
                            className="p-2 hover:bg-green-50 rounded transition-colors"
                            title="Edit"
                            onClick={() => console.log("Edit", row.original._id)}
                        >
                            <FiEdit className="w-4 h-4 text-gray-600 hover:text-green-600" />
                        </button>
                        <button
                            className="p-2 hover:bg-red-50 rounded transition-colors"
                            title="Delete"
                            onClick={() => console.log("Delete", row.original._id)}
                        >
                            <FiTrash2 className="w-4 h-4 text-gray-600 hover:text-red-600" />
                        </button>
                    </div>
                ),
            },
        ],
        []
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-t-blue-600 border-gray-200 rounded-full animate-spin mx-auto mb-3"></div>
                    <p className="text-gray-600">Loading users...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                <p className="font-semibold">Error</p>
                <p className="text-sm">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Users</h1>
                    <p className="text-gray-600">Manage your users and their permissions</p>
                </div>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    <FiPlus className="w-5 h-5" />
                    <span>Add User</span>
                </button>
            </div>

            {/* Filters */}
            <TableFilters
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                roleFilter={roleFilter}
                setRoleFilter={setRoleFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
            />

            {/* Table */}
            <UsersTable data={filteredUsers} columns={columns} />
        </div>
    );
};

export default Users;