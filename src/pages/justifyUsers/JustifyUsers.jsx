
import React, { useEffect, useState } from 'react';
import {
    Table,
    Input,
    Button,
    Card,
    Space,
    Avatar,
    Tag,
    Modal,
    Descriptions,
    Image,
    Popconfirm,
    message,
    Empty,
    Spin
} from 'antd';

import {
    SearchOutlined,
    ReloadOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    DeleteOutlined,
    UserOutlined
} from '@ant-design/icons';

import {
    getJustifyUsers,
    getJustifyUser,
    unbanedUser
} from '../../services/justifyUserService';

const JustifyUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [searchInput, setSearchInput] = useState('');

    const [detailModal, setDetailModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = async (currentPage = page, search = searchText) => {
        try {
            setLoading(true);

            const response = await getJustifyUsers(currentPage, search);

            if (response.result === '1') {
                setUsers(response.data || []);
                setTotal(response.recCnt || 0);
                setPage(response.page || currentPage);
            } else {
                setUsers([]);
                setTotal(0);
                message.error(response.error || 'Unable to fetch users');
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(1, '');
    }, []);

    const handleSearch = () => {
        setSearchText(searchInput.trim());
        setPage(1);
        fetchUsers(1, searchInput.trim());
    };

    const handleRefresh = () => {
        setSearchInput('');
        setSearchText('');
        setPage(1);
        fetchUsers(1, '');
    };

    const handleViewDetails = async (userId) => {
        try {
            setDetailLoading(true);
            setDetailModal(true);
            setSelectedUser(null);

            const response = await getJustifyUser(userId);

            if (response.result === '1') {
                setSelectedUser(response.data);
            } else {
                message.error(response.error || 'User details not found');
                setDetailModal(false);
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Unable to fetch user details'
            );
            setDetailModal(false);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleUserAction = async (userId, status) => {
        try {
            const response = await unbanedUser(userId, status);

            if (response.result === '1') {
                message.success(response.message);
                setDetailModal(false);
                setSelectedUser(null);
                fetchUsers(page, searchText);
            } else {
                message.error(response.error || 'Action failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Something went wrong'
            );
        }
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 70,
            render: (_, __, index) => (page - 1) * 10 + index + 1
        },
        {
            title: 'User',
            key: 'user',
            render: (_, record) => (
                <Space>
                    <Avatar
                        src={record.profile_image || undefined}
                        icon={<UserOutlined />}
                    />
                    <div>
                        <div className="font-semibold">
                            {record.name || '-'}
                        </div>
                        <div className="text-gray-500 text-xs">
                            @{record.user_name || '-'}
                        </div>
                    </div>
                </Space>
            )
        },
        {
            title: 'Phone',
            key: 'phone',
            render: (_, record) =>
                `${record.phone_num_cc || ''} ${record.phone_num || '-'}`
        },
        {
            title: 'Email',
            dataIndex: 'email_id',
            key: 'email_id',
            render: (value) => value || '-'
        },
        {
            title: 'Appeal Reason',
            dataIndex: 'reason_appeal',
            key: 'reason_appeal',
            ellipsis: true,
            render: (value) => value || '-'
        },
        {
            title: 'Reports',
            dataIndex: 'report_sentence',
            key: 'report_sentence',
            ellipsis: true,
            render: (value) => value || '-'
        },
        {
            title: 'Posts',
            dataIndex: 'post_count',
            key: 'post_count'
        },
        {
            title: 'Status',
            key: 'status',
            render: () => <Tag color="red">Banned</Tag>
        },
        {
            title: 'Action',
            key: 'action',
            fixed: 'right',
            width: 110,
            render: (_, record) => (
                <Button
                    type="primary"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewDetails(record.id)}
                >
                    View
                </Button>
            )
        }
    ];

    return (
        <div className="p-4">
            <Card
                title={
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <span className="text-lg font-semibold">
                            Justification Users
                        </span>
                        <Tag color="red">Total: {total}</Tag>
                    </div>
                }
            >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <Space.Compact className="max-w-full">
                        <Input
                            placeholder="Search name, username, phone..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onPressEnter={handleSearch}
                            allowClear
                            className="w-80"
                        />
                        <Button
                            type="primary"
                            icon={<SearchOutlined />}
                            onClick={handleSearch}
                        >
                            Search
                        </Button>
                    </Space.Compact>

                    <Button
                        icon={<ReloadOutlined />}
                        onClick={handleRefresh}
                    >
                        Refresh
                    </Button>
                </div>

                <Table
                    columns={columns}
                    dataSource={users}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 1200 }}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total,
                        showSizeChanger: false,
                        showTotal: (count) => `Total ${count} users`,
                        onChange: (newPage) => fetchUsers(newPage, searchText)
                    }}
                    locale={{
                        emptyText: <Empty description="No justification users found" />
                    }}
                />
            </Card>

            <Modal
                title="Justification User Details"
                open={detailModal}
                onCancel={() => {
                    setDetailModal(false);
                    setSelectedUser(null);
                }}
                footer={
                    selectedUser ? [
                        <Button
                            key="close"
                            onClick={() => setDetailModal(false)}
                        >
                            Close
                        </Button>,
                        <Popconfirm
                            key="delete"
                            title="Permanently delete this user?"
                            description="User and related posts will be deleted."
                            onConfirm={() =>
                                handleUserAction(selectedUser.id, 2)
                            }
                            okText="Delete"
                            cancelText="Cancel"
                        >
                            <Button
                                danger
                                icon={<DeleteOutlined />}
                            >
                                Delete User
                            </Button>
                        </Popconfirm>,
                        <Popconfirm
                            key="unban"
                            title="Unban this user?"
                            description="This will activate the user account and posts."
                            onConfirm={() =>
                                handleUserAction(selectedUser.id, 1)
                            }
                            okText="Unban"
                            cancelText="Cancel"
                        >
                            <Button
                                type="primary"
                                icon={<CheckCircleOutlined />}
                            >
                                Unban User
                            </Button>
                        </Popconfirm>
                    ] : null
                }
                width={800}
                destroyOnHidden
            >
                {detailLoading ? (
                    <div className="flex justify-center p-10">
                        <Spin size="large" />
                    </div>
                ) : selectedUser ? (
                    <div className="space-y-5">
                        <div className="flex items-center gap-4">
                            <Avatar
                                size={72}
                                src={selectedUser.profile_image || undefined}
                                icon={<UserOutlined />}
                            />
                            <div>
                                <div className="text-lg font-semibold">
                                    {selectedUser.name || '-'}
                                </div>
                                <div className="text-gray-500">
                                    @{selectedUser.user_name || '-'}
                                </div>
                                <Tag color="red">Banned Account</Tag>
                            </div>
                        </div>

                        <Descriptions
                            bordered
                            column={2}
                            size="small"
                        >
                            <Descriptions.Item label="User ID">
                                {selectedUser.id}
                            </Descriptions.Item>
                            <Descriptions.Item label="Email">
                                {selectedUser.email_id || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Phone">
                                {selectedUser.phone_num_cc || ''} {selectedUser.phone_num || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Report Reason">
                                {selectedUser.report_sentence || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Followers">
                                {selectedUser.follower_count ?? 0}
                            </Descriptions.Item>
                            <Descriptions.Item label="Following">
                                {selectedUser.following_count ?? 0}
                            </Descriptions.Item>
                            <Descriptions.Item label="Posts">
                                {selectedUser.post_count ?? 0}
                            </Descriptions.Item>
                            <Descriptions.Item label="Appeal Date">
                                {selectedUser.justify_createdAt
                                    ? new Date(selectedUser.justify_createdAt).toLocaleString()
                                    : '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Appeal Reason" span={2}>
                                {selectedUser.reason_appeal || '-'}
                            </Descriptions.Item>
                        </Descriptions>

                        <div>
                            <div className="font-semibold mb-2">
                                Supporting Evidence
                            </div>

                            {selectedUser.supporting_evidence?.length > 0 ? (
                                <Image.PreviewGroup>
                                    <div className="flex flex-wrap gap-3">
                                        {selectedUser.supporting_evidence.map(
                                            (image, index) => (
                                                <Image
                                                    key={index}
                                                    src={image}
                                                    width={110}
                                                    height={110}
                                                    className="object-cover rounded"
                                                />
                                            )
                                        )}
                                    </div>
                                </Image.PreviewGroup>
                            ) : (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description="No supporting evidence"
                                />
                            )}
                        </div>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
};

export default JustifyUsers;
