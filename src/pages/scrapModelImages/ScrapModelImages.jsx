
import { useEffect, useState } from 'react';
import {
    Card,
    Table,
    Input,
    Button,
    Image,
    Space,
    Popconfirm,
    message,
    Tag,
    Empty
} from 'antd';

import {
    SearchOutlined,
    ReloadOutlined,
    DeleteOutlined
} from '@ant-design/icons';

import {
    getScrapModelImages,
    deleteScrapModelImages
} from '../../services/scrapModelImagesService';

const ScrapModelImages = () => {

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchInput, setSearchInput] = useState('');
    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchScrapImages = async (
        currentPage = page,
        search = searchText
    ) => {
        try {
            setLoading(true);

            const response = await getScrapModelImages(
                currentPage,
                search
            );

            if (response.result === '1') {
                setData(response.data || []);
                setTotal(response.recCnt || 0);
            } else {
                setData([]);
                setTotal(0);
                message.error(response.error || 'Unable to fetch scrap images');
            }

        } catch (error) {
            setData([]);
            setTotal(0);

            message.error(
                error.response?.data?.error ||
                'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchScrapImages(page, searchText);
    }, [page, searchText]);

    const handleSearch = () => {
        setPage(1);
        setSearchText(searchInput.trim());
    };

    const handleRefresh = () => {
        setSearchInput('');
        setSearchText('');
        setPage(1);
    };

    const handleDelete = async (modelId) => {
        try {
            const response = await deleteScrapModelImages(modelId);

            if (response.result === '1') {
                message.success(response.message);

                const updatedTotal = total - 1;
                const lastPage = Math.max(
                    1,
                    Math.ceil(updatedTotal / 10)
                );

                setPage((currentPage) =>
                    currentPage > lastPage ? lastPage : currentPage
                );

                if (page <= lastPage) {
                    fetchScrapImages(page, searchText);
                }
            } else {
                message.error(response.error || 'Delete failed');
            }

        } catch (error) {
            message.error(
                error.response?.data?.error ||
                'Unable to delete scraped images'
            );
        }
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 80,
            render: (_, record, index) =>
                (page - 1) * 10 + index + 1
        },
        {
            title: 'Brand Name',
            dataIndex: 'brand_name',
            key: 'brand_name'
        },
        {
            title: 'Model Name',
            dataIndex: 'model_name',
            key: 'model_name'
        },
        {
            title: 'Model ID',
            dataIndex: 'model_id',
            key: 'model_id'
        },
        {
            title: 'Total Images',
            dataIndex: 'total_images',
            key: 'total_images',
            render: (count) => (
                <Tag color="blue">
                    {count} Images
                </Tag>
            )
        },
        {
            title: 'Images',
            key: 'images',
            render: (_, record) => (
                <Space size={4} wrap>
                    <Image.PreviewGroup>
                        {record.images?.slice(0, 4).map((image, index) => (
                            <Image
                                key={index}
                                src={image.image}
                                alt={image.image_name}
                                width={55}
                                height={55}
                                className="rounded-md object-cover"
                            />
                        ))}
                    </Image.PreviewGroup>

                    {record.total_images > 4 && (
                        <Tag color="purple">
                            +{record.total_images - 4}
                        </Tag>
                    )}
                </Space>
            )
        },
        {
            title: 'Action',
            key: 'action',
            width: 100,
            render: (_, record) => (
                <Popconfirm
                    title="Delete scraped images?"
                    description={`Are you sure you want to delete ${record.model_name} images?`}
                    okText="Yes"
                    cancelText="No"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => handleDelete(record.model_id)}
                >
                    <Button
                        danger
                        type="primary"
                        icon={<DeleteOutlined />}
                    >
                        Delete
                    </Button>
                </Popconfirm>
            )
        }
    ];

    return (
        <div className="p-6">

            <Card className="shadow-sm">

                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-xl font-semibold">
                        Scrap Model Images
                    </h2>

                    <div className="flex flex-wrap gap-2">

                        <Input
                            placeholder="Search model name"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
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

                    </div>

                </div>

                <Table
                    rowKey="model_id"
                    columns={columns}
                    dataSource={data}
                    loading={loading}
                    locale={{
                        emptyText: (
                            <Empty description="No scraped model images found" />
                        )
                    }}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total: total,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} records`,
                        onChange: (current) => setPage(current)
                    }}
                    scroll={{ x: 1000 }}
                />

            </Card>

        </div>
    );
};

export default ScrapModelImages;
