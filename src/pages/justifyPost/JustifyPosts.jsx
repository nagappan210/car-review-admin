
import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Col,
    Descriptions,
    Empty,
    Image,
    Input,
    Modal,
    Row,
    Space,
    Spin,
    Table,
    Tag,
    Typography,
    message
} from 'antd';
import {
    DeleteOutlined,
    EyeOutlined,
    ReloadOutlined,
    SearchOutlined,
    UnlockOutlined
} from '@ant-design/icons';

import {
    getBannedPosts,
    getJustifyUserPost,
    updateBannedPost
} from '../../services/bannedPostService';

const { Title, Text, Paragraph } = Typography;

const BannedPosts = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        current_page: 1,
        limit: 10,
        total: 0,
        total_pages: 0,
        has_next: false,
        has_prev: false
    });

    const [searchText, setSearchText] = useState('');
    const [searchValue, setSearchValue] = useState('');

    const [viewModal, setViewModal] = useState(false);
    const [viewLoading, setViewLoading] = useState(false);
    const [postDetails, setPostDetails] = useState(null);

    const [confirmModal, setConfirmModal] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [selectedAction, setSelectedAction] = useState(null);

    const fetchBannedPosts = useCallback(async (currentPage = 1) => {
        try {
            setLoading(true);

            const response = await getBannedPosts({
                page: currentPage
            });

            if (response?.result === '1') {
                const list = Array.isArray(response.data)
                    ? response.data
                    : [];

                setPosts(list);

                setPagination({
                    current_page: Number(response.pagination?.current_page) || currentPage,
                    limit: Number(response.pagination?.limit) || 10,
                    total: Number(response.pagination?.total) || 0,
                    total_pages: Number(response.pagination?.total_pages) || 0,
                    has_next: Boolean(response.pagination?.has_next),
                    has_prev: Boolean(response.pagination?.has_prev)
                });
            } else {
                setPosts([]);
                setPagination({
                    current_page: currentPage,
                    limit: 10,
                    total: 0,
                    total_pages: 0,
                    has_next: false,
                    has_prev: false
                });

                message.error(response?.error || 'Banned posts not found');
            }
        } catch (error) {
            console.error('fetchBannedPosts error:', error);
            setPosts([]);

            message.error(
                error?.response?.data?.error || 'Unable to fetch banned posts'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBannedPosts(page);
    }, [page, fetchBannedPosts]);

    const filteredPosts = posts.filter((item) => {
        if (!searchValue.trim()) return true;

        const search = searchValue.trim().toLowerCase();

        return (
            String(item.id ?? '').toLowerCase().includes(search) ||
            String(item.user_id ?? '').toLowerCase().includes(search) ||
            String(item.brand_name ?? '').toLowerCase().includes(search) ||
            String(item.model_name ?? '').toLowerCase().includes(search)
        );
    });

    const handleSearch = () => {
        setSearchValue(searchText);
    };

    const handleRefresh = () => {
        setSearchText('');
        setSearchValue('');
        setPage(1);
        fetchBannedPosts(1);
    };

    const handleView = async (record) => {
        try {
            setViewModal(true);
            setViewLoading(true);
            setPostDetails(null);

            const response = await getJustifyUserPost({
                user_id: record.user_id,
                user_post_id: record.id
            });

            if (response?.result === '1' && response?.data) {
                setPostDetails(response.data);
            } else {
                message.error(response?.error || 'Post details not found');
                setViewModal(false);
            }
        } catch (error) {
            console.error('getJustifyUserPost error:', error);

            message.error(
                error?.response?.data?.error || 'Unable to fetch post details'
            );

            setViewModal(false);
        } finally {
            setViewLoading(false);
        }
    };

    const openConfirmModal = (record, action) => {
        setSelectedPost(record);
        setSelectedAction(action);
        setConfirmModal(true);
    };

    const handlePostAction = async () => {
        if (!selectedPost || !selectedAction) return;

        try {
            setActionLoading(true);

            const status = selectedAction === 'unban' ? 1 : 2;

            const response = await updateBannedPost({
                user_id: selectedPost.user_id,
                post_id: selectedPost.id,
                status
            });

            if (response?.result === '1') {
                message.success(
                    response.message ||
                    (status === 1
                        ? 'Post unbanned successfully'
                        : 'Post deleted successfully')
                );

                setConfirmModal(false);
                setSelectedPost(null);
                setSelectedAction(null);

                const nextPage =
                    posts.length === 1 && page > 1
                        ? page - 1
                        : page;

                if (nextPage !== page) {
                    setPage(nextPage);
                } else {
                    fetchBannedPosts(page);
                }
            } else {
                message.error(response?.error || 'Action failed');
            }
        } catch (error) {
            console.error('handlePostAction error:', error);

            message.error(
                error?.response?.data?.error || 'Unable to complete action'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 75,
            render: (_, __, index) =>
                (pagination.current_page - 1) * pagination.limit + index + 1
        },
        {
            title: 'Post ID',
            dataIndex: 'id',
            key: 'id',
            width: 100
        },
        {
            title: 'User ID',
            dataIndex: 'user_id',
            key: 'user_id',
            width: 100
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
            title: 'Appeal Status',
            dataIndex: 'justify',
            key: 'justify',
            width: 140,
            render: (value) =>
                Number(value) === 1
                    ? <Tag color="success">Submitted</Tag>
                    : <Tag color="default">Not Submitted</Tag>
        },
        {
            title: 'Ban Date',
            dataIndex: 'banedAt',
            key: 'banedAt',
            width: 180,
            render: (value) =>
                value ? new Date(value).toLocaleString() : '-'
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 190,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        size="small"
                        onClick={() => handleView(record)}
                    >
                        View
                    </Button>

                    <Button
                        type="primary"
                        ghost
                        icon={<UnlockOutlined />}
                        size="small"
                        onClick={() => openConfirmModal(record, 'unban')}
                    >
                        Unban
                    </Button>

                    <Button
                        danger
                        icon={<DeleteOutlined />}
                        size="small"
                        onClick={() => openConfirmModal(record, 'delete')}
                    />
                </Space>
            )
        }
    ];

    return (
        <div className="p-4">
            <Card>
                <Row
                    justify="space-between"
                    align="middle"
                    gutter={[16, 16]}
                    className="mb-4"
                >
                    <Col>
                        <Title level={4} className="!mb-0">
                            Banned Posts
                        </Title>

                        <Text type="secondary">
                            Manage banned posts and justification requests
                        </Text>
                    </Col>

                    <Col>
                        <Space wrap>
                            <Input
                                placeholder="Search post ID, user ID, brand, model"
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                onPressEnter={handleSearch}
                                prefix={<SearchOutlined />}
                                allowClear
                                style={{ width: 280 }}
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
                        </Space>
                    </Col>
                </Row>

                <Row gutter={16} className="mb-4">
                    <Col>
                        <Text type="secondary">
                            Total Banned Posts
                        </Text>

                        <Title level={4} className="!mb-0">
                            {pagination.total}
                        </Title>
                    </Col>
                </Row>

                <Table
                    rowKey={(record) => record.id}
                    columns={columns}
                    dataSource={filteredPosts}
                    loading={loading}
                    scroll={{ x: 1200 }}
                    pagination={{
                        current: page,
                        pageSize: pagination.limit,
                        total: searchValue
                            ? filteredPosts.length
                            : pagination.total,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} posts`,
                        onChange: (current) => {
                            if (!searchValue) {
                                setPage(current);
                            }
                        }
                    }}
                    locale={{
                        emptyText: (
                            <Empty description="No banned posts found" />
                        )
                    }}
                />
            </Card>

            <Modal
                title="Banned Post Details"
                open={viewModal}
                onCancel={() => {
                    setViewModal(false);
                    setPostDetails(null);
                }}
                footer={[
                    <Button
                        key="close"
                        onClick={() => {
                            setViewModal(false);
                            setPostDetails(null);
                        }}
                    >
                        Close
                    </Button>
                ]}
                width={900}
            >
                {viewLoading ? (
                    <div className="flex justify-center p-10">
                        <Spin size="large" />
                    </div>
                ) : postDetails ? (
                    <Space
                        direction="vertical"
                        size="large"
                        className="w-full"
                    >
                        <Card title="User Details" size="small">
                            <Descriptions bordered column={2} size="small">
                                <Descriptions.Item label="User ID">
                                    {postDetails.user_id || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Username">
                                    {postDetails.user_name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Name">
                                    {postDetails.name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Phone">
                                    {postDetails.country_code || ''} {postDetails.phone_number || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Followers">
                                    {postDetails.follower_count ?? 0}
                                </Descriptions.Item>

                                <Descriptions.Item label="Following">
                                    {postDetails.following_count ?? 0}
                                </Descriptions.Item>

                                <Descriptions.Item label="Total Posts">
                                    {postDetails.post_count ?? 0}
                                </Descriptions.Item>
                            </Descriptions>

                            {postDetails.profile_image && (
                                <div className="mt-3">
                                    <Image
                                        src={postDetails.profile_image}
                                        width={90}
                                        height={90}
                                        style={{
                                            objectFit: 'cover',
                                            borderRadius: '50%'
                                        }}
                                    />
                                </div>
                            )}
                        </Card>

                        <Card title="Post Details" size="small">
                            <Descriptions bordered column={2} size="small">
                                <Descriptions.Item label="Post ID">
                                    {postDetails.post_id || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Post Type">
                                    {postDetails.post_type || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Brand">
                                    {postDetails.brand_name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Model">
                                    {postDetails.model_name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Variant">
                                    {postDetails.variant_name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Views">
                                    {postDetails.view_count ?? 0}
                                </Descriptions.Item>

                                <Descriptions.Item label="Ban Date">
                                    {postDetails.banedAt
                                        ? new Date(postDetails.banedAt).toLocaleString()
                                        : '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Justification Updated">
                                    {postDetails.justify_updatedAt
                                        ? new Date(postDetails.justify_updatedAt).toLocaleString()
                                        : '-'}
                                </Descriptions.Item>
                            </Descriptions>

                            <div className="mt-3">
                                <Text strong>Description</Text>
                                <Paragraph className="mt-1">
                                    {postDetails.description || '-'}
                                </Paragraph>
                            </div>

                            {postDetails.images?.length > 0 && (
                                <div className="mt-3">
                                    <Text strong>Post Images</Text>

                                    <div className="flex flex-wrap gap-3 mt-2">
                                        {postDetails.images.map((image, index) => (
                                            <Image
                                                key={index}
                                                src={image}
                                                width={120}
                                                height={110}
                                                style={{ objectFit: 'cover' }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}

                            {postDetails.thumbnail && (
                                <div className="mt-3">
                                    <Text strong>Video Thumbnail</Text>

                                    <div className="mt-2">
                                        <Image
                                            src={postDetails.thumbnail}
                                            width={180}
                                        />
                                    </div>
                                </div>
                            )}

                            {postDetails.video && (
                                <div className="mt-3">
                                    <Text strong>Post Video</Text>

                                    <video
                                        src={postDetails.video}
                                        controls
                                        style={{
                                            width: '100%',
                                            maxHeight: 350
                                        }}
                                    />
                                </div>
                            )}
                        </Card>

                        <Card title="Justification Details" size="small">
                            <Descriptions bordered column={2} size="small">
                                <Descriptions.Item label="Justification ID">
                                    {postDetails.justify_id || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Justification User ID">
                                    {postDetails.justify_user_id || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Name">
                                    {postDetails.justify_name || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Email">
                                    {postDetails.justify_email || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Report Reason">
                                    {postDetails.report_sentence || '-'}
                                </Descriptions.Item>

                                <Descriptions.Item label="Appeal Status">
                                    {postDetails.justify_id
                                        ? <Tag color="success">Submitted</Tag>
                                        : <Tag>Not Submitted</Tag>}
                                </Descriptions.Item>
                            </Descriptions>

                            <div className="mt-3">
                                <Text strong>Appeal Reason</Text>
                                <Paragraph className="mt-1">
                                    {postDetails.reason_appeal || '-'}
                                </Paragraph>
                            </div>

                            {postDetails.supporting_evidence?.length > 0 && (
                                <div className="mt-3">
                                    <Text strong>Supporting Evidence</Text>

                                    <div className="flex flex-wrap gap-3 mt-2">
                                        {postDetails.supporting_evidence.map((file, index) => (
                                            <Image
                                                key={index}
                                                src={file}
                                                width={120}
                                                height={110}
                                                style={{ objectFit: 'cover' }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </Card>
                    </Space>
                ) : (
                    <Empty description="Post details not available" />
                )}
            </Modal>

            <Modal
                title={
                    selectedAction === 'unban'
                        ? 'Unban Post'
                        : 'Delete Post'
                }
                open={confirmModal}
                onCancel={() => {
                    setConfirmModal(false);
                    setSelectedPost(null);
                    setSelectedAction(null);
                }}
                onOk={handlePostAction}
                confirmLoading={actionLoading}
                okText={
                    selectedAction === 'unban'
                        ? 'Unban'
                        : 'Delete'
                }
                okButtonProps={{
                    danger: selectedAction === 'delete'
                }}
            >
                <Paragraph>
                    {selectedAction === 'unban'
                        ? `Are you sure you want to unban post ID ${selectedPost?.id}?`
                        : `Are you sure you want to permanently delete post ID ${selectedPost?.id}? This action cannot be undone.`}
                </Paragraph>
            </Modal>
        </div>
    );
};

export default BannedPosts;
