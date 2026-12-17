
import { useEffect, useState } from 'react';
import {
    Table,
    Input,
    Button,
    Card,
    Space,
    Tag,
    Image,
    Tabs,
    message,
    Empty
} from 'antd';
import {
    SearchOutlined,
    ReloadOutlined,
    PlayCircleOutlined,
    UserOutlined
} from '@ant-design/icons';

import { getUserReels } from '../../services/userReelsService';

const UserReels = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [status, setStatus] = useState(1);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0
    });

    const fetchReels = async (
        selectedStatus = status,
        selectedPage = page,
        search = searchText
    ) => {
        try {
            setLoading(true);

            const response = await getUserReels(
                selectedStatus,
                selectedPage,
                search
            );

            if (response.result === '1') {
                setData(response.data || []);

                setPagination({
                    current: response.page || selectedPage,
                    pageSize: response.limit || 10,
                    total: response.recCnt || 0
                });
            } else {
                setData([]);
                setPagination({
                    current: 1,
                    pageSize: 10,
                    total: 0
                });

                message.error(response.error || 'Unable to fetch reels');
            }
        } catch (error) {
            setData([]);
            message.error(
                error.response?.data?.error || 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReels(status, page, searchText);
    }, [status, page]);

    const handleSearch = () => {
        setPage(1);
        fetchReels(status, 1, searchText);
    };

    const handleRefresh = () => {
        setSearchText('');
        setPage(1);
        fetchReels(status, 1, '');
    };

    const handleTabChange = (key) => {
        const selectedStatus = Number(key);
        setStatus(selectedStatus);
        setPage(1);
        setSearchText('');
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 80,
            render: (_, record, index) =>
                (pagination.current - 1) * pagination.pageSize + index + 1
        },
        {
            title: 'User',
            key: 'user',
            render: (_, record) => (
                <Space>
                    {record.profile_image ? (
                        <Image
                            src={record.profile_image}
                            width={45}
                            height={45}
                            className="rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-11 h-11 rounded-full bg-gray-200 flex items-center justify-center">
                            <UserOutlined />
                        </div>
                    )}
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
            title: 'Brand',
            dataIndex: 'brand_name',
            key: 'brand_name',
            render: (value) => value || '-'
        },
        {
            title: 'Model',
            dataIndex: 'model_name',
            key: 'model_name',
            render: (value) => value || '-'
        },
        {
            title: 'Description',
            dataIndex: 'description',
            key: 'description',
            ellipsis: true,
            render: (value) => value || '-'
        },
        {
            title: 'Reel',
            key: 'reel',
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    {record.thumbnail ? (
                        <Image
                            src={record.thumbnail}
                            width={65}
                            height={65}
                            className="rounded-lg object-cover"
                        />
                    ) : record.video ? (
                        <a
                            href={record.video}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1"
                        >
                            <PlayCircleOutlined />
                            View Video
                        </a>
                    ) : (
                        '-'
                    )}
                    {record.video && record.thumbnail && (
                        <a
                            href={record.video}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <PlayCircleOutlined />
                        </a>
                    )}
                </div>
            )
        },
        {
            title: 'Views',
            dataIndex: 'view_count',
            key: 'view_count',
            render: (value) => value ?? 0
        },
        {
            title: 'Status',
            dataIndex: 'is_delete',
            key: 'status',
            render: (value) => (
                <Tag color={Number(value) === 0 ? 'success' : 'error'}>
                    {Number(value) === 0 ? 'Active' : 'Inactive'}
                </Tag>
            )
        },
        {
            title: 'Created Date',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (value) =>
                value ? new Date(value).toLocaleDateString() : '-'
        }
    ];

    return (
        <div className="p-4 md:p-6">
            <Card>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <h2 className="text-xl font-semibold m-0">
                            User Reels
                        </h2>

                        <Space.Compact>
                            <Input
                                placeholder="Search user, brand, model..."
                                value={searchText}
                                onChange={(e) =>
                                    setSearchText(e.target.value)
                                }
                                onPressEnter={handleSearch}
                                allowClear
                                className="w-64"
                            />
                            <Button
                                type="primary"
                                icon={<SearchOutlined />}
                                onClick={handleSearch}
                            >
                                Search
                            </Button>
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={handleRefresh}
                            >
                                Refresh
                            </Button>
                        </Space.Compact>
                    </div>

                    <Tabs
                        activeKey={String(status)}
                        onChange={handleTabChange}
                        items={[
                            {
                                key: '1',
                                label: 'Active Reels'
                            },
                            {
                                key: '2',
                                label: 'Inactive Reels'
                            }
                        ]}
                    />

                    <Table
                        rowKey="id"
                        columns={columns}
                        dataSource={data}
                        loading={loading}
                        pagination={{
                            current: pagination.current,
                            pageSize: pagination.pageSize,
                            total: pagination.total,
                            showSizeChanger: false,
                            showTotal: (total) => `Total ${total} reels`,
                            onChange: (current) => setPage(current)
                        }}
                        locale={{
                            emptyText: <Empty description="No reels found" />
                        }}
                        scroll={{ x: 1100 }}
                    />
                </div>
            </Card>
        </div>
    );
};

export default UserReels;
