
import { useEffect, useState } from 'react';

import {
    Button,
    Card,
    Col,
    Form,
    Input,
    Modal,
    Popconfirm,
    Row,
    Select,
    Space,
    Table,
    Upload,
    message,
    Tag
} from 'antd';

import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    UploadOutlined,
    EditOutlined,
    DeleteOutlined,
    FileExcelOutlined,
    LinkOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getCarVideos,
    addCarVideo,
    updateCarVideo,
    deleteCarVideo,
    uploadCarVideoCSV
} from '../../services/carVideoService';

const getList = (response) => {
    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.data?.data)) {
        return response.data.data;
    }

    if (Array.isArray(response?.result)) {
        return response.result;
    }

    return [];
};

const getBrandId = (item) =>
    item?.brand_id ?? item?.id;

const getBrandName = (item) =>
    item?.brand_name ?? item?.name ?? item?.brand ?? '';

const getBodyTypeId = (item) =>
    item?.body_type_id ?? item?.id;

const getBodyTypeName = (item) =>
    item?.body_type_name ?? item?.body_type ?? item?.name ?? '';

const getModelId = (item) =>
    item?.model_id ?? item?.id;

const getModelName = (item) =>
    item?.model_name ?? item?.name ?? '';

const getRecordId = (record) =>
    record?.id ?? record?._id;

const CarVideos = () => {
    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [csvLoading, setCsvLoading] = useState(false);

    const [records, setRecords] = useState([]);

    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [searchText, setSearchText] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editingRecord, setEditingRecord] = useState(null);

    const [selectedBrandId, setSelectedBrandId] = useState(null);
    const [selectedBodyTypeId, setSelectedBodyTypeId] = useState(null);

    const [csvFile, setCsvFile] = useState(null);

    const loadDropdowns = async () => {
        try {
            const [
                brandResponse,
                bodyResponse,
                modelResponse
            ] = await Promise.all([
                getBrands({ page: 1, limit: 100 }),
                getBodyTypes({ page: 1, limit: 100 }),
                getModels({ page: 1, limit: 100 })
            ]);

            setBrands(getList(brandResponse));
            setBodyTypes(getList(bodyResponse));
            setModels(getList(modelResponse));
        } catch (error) {
            message.error('Dropdown loading failed');
        }
    };

    const fetchCarVideos = async (
        currentPage = page,
        search = searchText
    ) => {
        try {
            setLoading(true);

            const response = await getCarVideos(
                currentPage,
                search
            );

            if (response?.result === '1') {
                setRecords(
                    Array.isArray(response.data)
                        ? response.data
                        : []
                );

                setTotal(Number(response.recCnt || 0));
            } else {
                setRecords([]);
                setTotal(0);
            }
        } catch (error) {
            message.error(
                error?.response?.data?.error ||
                error?.message ||
                'Unable to load car videos'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDropdowns();
    }, []);

    useEffect(() => {
        fetchCarVideos(page, searchText);
    }, [page]);

    const filteredBodyTypes = bodyTypes.filter((item) => {
        const itemBrandId = item?.brand_id;

        return (
            !selectedBrandId ||
            !itemBrandId ||
            Number(itemBrandId) === Number(selectedBrandId)
        );
    });

    const filteredModels = models.filter((item) => {
        const itemBrandId = item?.brand_id;
        const itemBodyTypeId = item?.body_type_id;

        const brandMatch =
            !selectedBrandId ||
            !itemBrandId ||
            Number(itemBrandId) === Number(selectedBrandId);

        const bodyMatch =
            !selectedBodyTypeId ||
            !itemBodyTypeId ||
            Number(itemBodyTypeId) === Number(selectedBodyTypeId);

        return brandMatch && bodyMatch;
    });

    const handleBrandChange = (value) => {
        setSelectedBrandId(value);
        setSelectedBodyTypeId(null);

        form.setFieldsValue({
            body_type_id: undefined,
            model_id: undefined
        });
    };

    const handleBodyTypeChange = (value) => {
        setSelectedBodyTypeId(value);

        form.setFieldValue('model_id', undefined);
    };

    const openAddModal = () => {
        setEditingRecord(null);

        setSelectedBrandId(null);
        setSelectedBodyTypeId(null);

        form.resetFields();

        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditingRecord(record);

        setSelectedBrandId(record.brand_id);
        setSelectedBodyTypeId(record.body_type_id);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type_id: record.body_type_id,
            model_id: record.model_id,
            video_url: record.video
        });

        setModalOpen(true);
    };

    const getSelectedNames = (values) => {
        const selectedBrand = brands.find(
            (item) =>
                Number(getBrandId(item)) === Number(values.brand_id)
        );

        const selectedBodyType = bodyTypes.find(
            (item) =>
                Number(getBodyTypeId(item)) === Number(values.body_type_id)
        );

        const selectedModel = models.find(
            (item) =>
                Number(getModelId(item)) === Number(values.model_id)
        );

        return {
            brand_name:
                getBrandName(selectedBrand) ||
                editingRecord?.brand_name ||
                '',

            body_type_name:
                getBodyTypeName(selectedBodyType) ||
                editingRecord?.body_type_name ||
                '',

            model_name:
                getModelName(selectedModel) ||
                editingRecord?.model_name ||
                ''
        };
    };

    const handleSubmit = async (values) => {
        try {
            const names = getSelectedNames(values);

            if (
                !names.brand_name ||
                !names.body_type_name ||
                !names.model_name
            ) {
                message.error('Unable to get selected Brand, Body Type or Model name');
                return;
            }

            const payload = {
                ...values,
                ...names,
                brand_id: Number(values.brand_id),
                body_type_id: Number(values.body_type_id),
                model_id: Number(values.model_id),
                video_url: values.video_url.trim()
            };

            setSaving(true);

            let response;

            if (editingRecord) {
                response = await updateCarVideo(
                    getRecordId(editingRecord),
                    payload
                );
            } else {
                response = await addCarVideo(payload);
            }

            if (response?.result === '1') {
                message.success(
                    response.message || 'Saved successfully'
                );

                setModalOpen(false);
                form.resetFields();

                fetchCarVideos(page, searchText);
            } else {
                message.error(
                    response?.error ||
                    response?.message ||
                    'Operation failed'
                );
            }
        } catch (error) {
            message.error(
                error?.response?.data?.error ||
                error?.message ||
                'Something went wrong'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (record) => {
        try {
            const response = await deleteCarVideo(
                getRecordId(record)
            );

            if (response?.result === '1') {
                message.success(
                    response.message || 'Deleted successfully'
                );

                fetchCarVideos(page, searchText);
            } else {
                message.error(
                    response?.error ||
                    response?.message ||
                    'Delete failed'
                );
            }
        } catch (error) {
            message.error(
                error?.response?.data?.error ||
                error?.message ||
                'Delete failed'
            );
        }
    };

    const handleSearch = () => {
        setPage(1);
        fetchCarVideos(1, searchText);
    };

    const handleRefresh = () => {
        setSearchText('');
        setPage(1);

        fetchCarVideos(1, '');
        loadDropdowns();
    };

    const handleCsvUpload = async () => {
        if (!csvFile) {
            message.warning('Please select CSV file');
            return;
        }

        try {
            setCsvLoading(true);

            const response = await uploadCarVideoCSV(csvFile);

            if (response?.result === '1') {
                const resultData = response.data || {};

                message.success(
                    `${response.message}. Inserted: ${resultData.inserted_count || 0}, Failed: ${resultData.failed_count || 0}`
                );

                setCsvModalOpen(false);
                setCsvFile(null);

                fetchCarVideos(1, searchText);
                setPage(1);

                if (resultData.failed_rows?.length) {
                    Modal.info({
                        title: 'CSV Upload Failed Rows',
                        width: 650,
                        content: (
                            <div className="max-h-80 overflow-y-auto">
                                {resultData.failed_rows.map((item, index) => (
                                    <div key={index} className="mb-2">
                                        <Tag color="red">
                                            Row {item.row}
                                        </Tag>
                                        {item.error}
                                    </div>
                                ))}
                            </div>
                        )
                    });
                }
            } else {
                message.error(
                    response?.error ||
                    response?.message ||
                    'CSV upload failed'
                );
            }
        } catch (error) {
            message.error(
                error?.response?.data?.error ||
                error?.message ||
                'CSV upload failed'
            );
        } finally {
            setCsvLoading(false);
        }
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 75,
            render: (_, __, index) =>
                (page - 1) * 10 + index + 1
        },
        {
            title: 'Brand',
            dataIndex: 'brand_name',
            key: 'brand_name'
        },
        {
            title: 'Body Type',
            dataIndex: 'body_type_name',
            key: 'body_type_name'
        },
        {
            title: 'Model',
            dataIndex: 'model_name',
            key: 'model_name'
        },
        {
            title: 'Video URL',
            dataIndex: 'video',
            key: 'video',
            render: (video) => (
                <a
                    href={video}
                    target="_blank"
                    rel="noreferrer"
                    className="break-all"
                >
                    <LinkOutlined className="mr-1" />
                    Open Video
                </a>
            )
        },
        {
            title: 'Action',
            key: 'action',
            width: 130,
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Are you sure to delete?"
                        onConfirm={() => handleDelete(record)}
                    >
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                        />
                    </Popconfirm>
                </Space>
            )
        }
    ];

    return (
        <div className="p-4">
            <Card
                title="Car Videos"
                extra={
                    <Space wrap>
                        <Button
                            icon={<FileExcelOutlined />}
                            onClick={() => {
                                setCsvFile(null);
                                setCsvModalOpen(true);
                            }}
                        >
                            CSV Upload
                        </Button>

                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openAddModal}
                        >
                            Add Car Video
                        </Button>
                    </Space>
                }
            >
                <Row gutter={[12, 12]} className="mb-4">
                    <Col xs={24} sm={12} md={8}>
                        <Input
                            placeholder="Search brand, body type, model, video"
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) =>
                                setSearchText(e.target.value)
                            }
                            onPressEnter={handleSearch}
                        />
                    </Col>

                    <Col>
                        <Button
                            type="primary"
                            icon={<SearchOutlined />}
                            onClick={handleSearch}
                        >
                            Search
                        </Button>
                    </Col>

                    <Col>
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={handleRefresh}
                        >
                            Refresh
                        </Button>
                    </Col>
                </Row>

                <Table
                    rowKey={(record) => getRecordId(record)}
                    columns={columns}
                    dataSource={records}
                    loading={loading}
                    scroll={{ x: 900 }}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total,
                        showSizeChanger: false,
                        onChange: (current) => setPage(current)
                    }}
                />
            </Card>

            <Modal
                title={
                    editingRecord
                        ? 'Edit Car Video'
                        : 'Add Car Video'
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={() => form.submit()}
                confirmLoading={saving}
                okText={editingRecord ? 'Update' : 'Add'}
                width={700}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <Row gutter={16}>
                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Brand"
                                name="brand_id"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please select brand'
                                    }
                                ]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Brand"
                                    optionFilterProp="label"
                                    onChange={handleBrandChange}
                                    options={brands.map((item) => ({
                                        value: getBrandId(item),
                                        label: getBrandName(item)
                                    })).filter((item) => item.value != null && item.label)}
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Body Type"
                                name="body_type_id"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please select body type'
                                    }
                                ]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Body Type"
                                    optionFilterProp="label"
                                    disabled={!selectedBrandId}
                                    onChange={handleBodyTypeChange}
                                    options={filteredBodyTypes.map((item) => ({
                                        value: getBodyTypeId(item),
                                        label: getBodyTypeName(item)
                                    })).filter((item) => item.value != null && item.label)}
                                />
                            </Form.Item>
                        </Col>

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Model"
                                name="model_id"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please select model'
                                    }
                                ]}
                            >
                                <Select
                                    showSearch
                                    placeholder="Select Model"
                                    optionFilterProp="label"
                                    disabled={!selectedBodyTypeId}
                                    options={filteredModels.map((item) => ({
                                        value: getModelId(item),
                                        label: getModelName(item)
                                    })).filter((item) => item.value != null && item.label)}
                                />
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item
                                label="Video URL"
                                name="video_url"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please enter video URL'
                                    },
                                    {
                                        type: 'url',
                                        message: 'Please enter a valid video URL'
                                    }
                                ]}
                            >
                                <Input
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    prefix={<LinkOutlined />}
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Modal>

            <Modal
                title="Upload Car Videos CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCsvUpload}
                confirmLoading={csvLoading}
                okText="Upload"
            >
                <div className="mb-4">
                    <p className="mb-2 font-medium">
                        Select CSV File
                    </p>

                    <Upload
                        accept=".csv"
                        maxCount={1}
                        beforeUpload={(file) => {
                            setCsvFile(file);
                            return false;
                        }}
                        onRemove={() => {
                            setCsvFile(null);
                        }}
                        fileList={
                            csvFile
                                ? [{
                                    uid: '-1',
                                    name: csvFile.name,
                                    status: 'done'
                                }]
                                : []
                        }
                    >
                        <Button icon={<UploadOutlined />}>
                            Choose CSV File
                        </Button>
                    </Upload>
                </div>

                <div className="rounded-lg bg-gray-100 p-3">
                    <p className="mb-2 font-semibold">
                        CSV Format
                    </p>

                    <p className="text-sm text-gray-600">
                        Required headers:
                    </p>

                    <p className="mt-1 break-all text-sm">
                        brand_name,body_type,model_name,video
                    </p>

                    <p className="mt-3 text-sm text-gray-600">
                        Example:
                    </p>

                    <p className="break-all text-sm">
                        TATA,Hatchbacks,Tiago,https://www.youtube.com/watch?v=example
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default CarVideos;
