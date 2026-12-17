
import { useEffect, useState } from 'react';
import {
    Avatar,
    Button,
    Card,
    Empty,
    Input,
    message,
    Modal,
    Select,
    Spin,
    Table,
    Tag
} from 'antd';

import {
    SearchOutlined,
    ReloadOutlined,
    EyeOutlined,
    UserOutlined
} from '@ant-design/icons';

import api from '../../services/api';

const Users = () => {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const [status, setStatus] = useState(1);
    const [page, setPage] = useState(1);

    const [searchText, setSearchText] = useState('');

    const [pagination, setPagination] = useState({
        page: 1,
        limit: 1,
        recCnt: 0,
        totalPages: 0,
        nxtpage: null
    });

    const [selectedUser, setSelectedUser] = useState(null);
    const [viewModal, setViewModal] = useState(false);

    const fetchUsers = async () => {

        try {

            setLoading(true);

            const response = await api.post('/admin/get_users', {
                status: status,
                page: page,
                search_text: searchText.trim()
            });

            if (response.data.result === "1") {

                const userData = response.data.data;

                setUsers(userData.users || []);

                setPagination({
                    page: userData.page,
                    limit: userData.limit,
                    recCnt: userData.recCnt,
                    totalPages: userData.totalPages,
                    nxtpage: userData.nxtpage
                });

            } else {

                setUsers([]);
                setPagination({
                    page: 1,
                    limit: 1,
                    recCnt: 0,
                    totalPages: 0,
                    nxtpage: null
                });

                message.error(response.data.error || 'Unable to fetch users');

            }

        } catch (error) {

            console.error('Fetch users error:', error);

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

            setUsers([]);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        const timer = setTimeout(() => {
            fetchUsers();
        }, 400);

        return () => clearTimeout(timer);

    }, [status, page, searchText]);

    const handleSearch = (value) => {

        setSearchText(value);
        setPage(1);

    };

    const handleStatusChange = (value) => {

        setStatus(value);
        setPage(1);
        setSearchText('');

    };

    const handleRefresh = () => {

        fetchUsers();

    };

    const handleViewUser = (record) => {

        setSelectedUser(record);
        setViewModal(true);

    };

    const columns = [

        {
            title: 'Profile',
            dataIndex: 'profile_image',
            key: 'profile_image',
            render: (image) => (
                <Avatar
                    src={image || undefined}
                    icon={!image && <UserOutlined />}
                    size={42}
                />
            )
        },

        {
            title: 'User Details',
            key: 'user_details',
            render: (_, record) => (
                <div>
                    <p className="font-semibold text-slate-800">
                        {record.name || '-'}
                    </p>

                    <p className="text-xs text-slate-500">
                        @{record.user_name || '-'}
                    </p>
                </div>
            )
        },

        {
            title: 'User ID',
            dataIndex: 'id',
            key: 'id'
        },

        {
            title: 'Phone Number',
            key: 'phone',
            render: (_, record) => (
                <span>
                    {record.country_code} {record.phone_number}
                </span>
            )
        },

        {
            title: 'Registered Date',
            dataIndex: 'register_verifyedAt',
            key: 'register_verifyedAt',
            render: (date) => (
                date
                    ? new Date(date).toLocaleDateString('en-IN')
                    : '-'
            )
        },

        {
            title: 'Status',
            key: 'status',
            render: (_, record) => {

                if (record.is_deleted) {
                    return <Tag color="red">Deleted</Tag>;
                }

                if (record.account_status === 1) {
                    return <Tag color="red">Inactive</Tag>;
                }

                return <Tag color="green">Active</Tag>;

            }
        },

        {
            title: 'Action',
            key: 'action',
            align: 'center',
            render: (_, record) => (
                <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewUser(record)}
                />
            )
        }

    ];

    return (

        <div className="space-y-6">

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Users
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage and view registered users
                    </p>
                </div>

                <Button
                    icon={<ReloadOutlined />}
                    onClick={handleRefresh}
                >
                    Refresh
                </Button>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                <Card>
                    <p className="text-sm text-slate-500">
                        Total Users
                    </p>

                    <h2 className="text-2xl font-bold text-slate-800 mt-2">
                        {pagination.recCnt}
                    </h2>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Current Page
                    </p>

                    <h2 className="text-2xl font-bold text-blue-600 mt-2">
                        {pagination.page}
                    </h2>
                </Card>

                <Card>
                    <p className="text-sm text-slate-500">
                        Total Pages
                    </p>

                    <h2 className="text-2xl font-bold text-slate-800 mt-2">
                        {pagination.totalPages}
                    </h2>
                </Card>

            </div>

            <Card>

                <div className="flex flex-col md:flex-row gap-3 mb-5">

                    <Select
                        value={status}
                        onChange={handleStatusChange}
                        className="w-full md:w-48"
                        options={[
                            {
                                label: 'Active Users',
                                value: 1
                            },
                            {
                                label: 'Deleted Users',
                                value: 2
                            }
                        ]}
                    />

                    <Input
                        placeholder="Search name, username or phone number..."
                        prefix={<SearchOutlined />}
                        value={searchText}
                        onChange={(e) => handleSearch(e.target.value)}
                        allowClear
                    />

                </div>

                <Spin spinning={loading}>

                    <Table
                        columns={columns}
                        dataSource={users}
                        rowKey="id"
                        pagination={false}
                        locale={{
                            emptyText: (
                                <Empty description="No users found" />
                            )
                        }}
                        scroll={{
                            x: 900
                        }}
                    />

                </Spin>

                <div className="flex items-center justify-between mt-5">

                    <p className="text-sm text-slate-500">
                        Total Records: {pagination.recCnt}
                    </p>

                    <div className="flex gap-2">

                        <Button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </Button>

                        <Button disabled>
                            {page} / {pagination.totalPages || 1}
                        </Button>

                        <Button
                            disabled={
                                !pagination.nxtpage || loading
                            }
                            onClick={() => setPage(pagination.nxtpage)}
                        >
                            Next
                        </Button>

                    </div>

                </div>

            </Card>

            <Modal
                title="User Details"
                open={viewModal}
                onCancel={() => setViewModal(false)}
                footer={[
                    <Button
                        key="close"
                        onClick={() => setViewModal(false)}
                    >
                        Close
                    </Button>
                ]}
            >

                {selectedUser && (

                    <div className="space-y-4">

                        <div className="flex items-center gap-4">

                            <Avatar
                                size={64}
                                src={selectedUser.profile_image || undefined}
                                icon={!selectedUser.profile_image && <UserOutlined />}
                            />

                            <div>
                                <h3 className="font-semibold text-lg">
                                    {selectedUser.name}
                                </h3>

                                <p className="text-slate-500">
                                    @{selectedUser.user_name}
                                </p>
                            </div>

                        </div>

                        <div className="border-t pt-4 space-y-3">

                            <p>
                                <strong>User ID:</strong> {selectedUser.id}
                            </p>

                            <p>
                                <strong>Phone:</strong> {selectedUser.country_code} {selectedUser.phone_number}
                            </p>

                            <p>
                                <strong>Account Status:</strong> {selectedUser.account_status}
                            </p>

                            <p>
                                <strong>Deleted:</strong> {selectedUser.is_deleted ? 'Yes' : 'No'}
                            </p>

                            <p>
                                <strong>Registered Date:</strong>{' '}
                                {selectedUser.register_verifyedAt
                                    ? new Date(selectedUser.register_verifyedAt).toLocaleString('en-IN')
                                    : '-'}
                            </p>

                        </div>

                    </div>

                )}

            </Modal>

        </div>

    );

};

export default Users;
