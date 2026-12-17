
import { useEffect, useState } from 'react';

import {
    Button,
    Card,
    Col,
    Form,
    Image,
    Input,
    Modal,
    Popconfirm,
    Row,
    Select,
    Space,
    Table,
    Tag,
    Upload,
    message
} from 'antd';

import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    UploadOutlined,
    EditOutlined,
    DeleteOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getModelImages,
    addModelImage,
    updateModelImage,
    deleteModelImage
} from '../../services/modelImageService';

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

const ModelImages = () => {
    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [records, setRecords] = useState([]);

    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [searchText, setSearchText] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);

    const [imageFiles, setImageFiles] = useState([]);
    const [existingImages, setExistingImages] = useState([]);

    const [selectedBrandId, setSelectedBrandId] = useState(null);
    const [selectedBodyTypeId, setSelectedBodyTypeId] = useState(null);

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

    const fetchModelImages = async (
        currentPage = page,
        search = searchText
    ) => {
        try {
            setLoading(true);

            const response = await getModelImages(
                currentPage,
                search
            );

            if (response?.result === '1') {
                const responseData = response?.data;

                const list = Array.isArray(responseData)
                    ? responseData
                    : responseData?.data ?? [];

                setRecords(list);

                setTotal(
                    responseData?.recCnt ??
                    responseData?.total ??
                    response?.recCnt ??
                    list.length
                );
            } else {
                setRecords([]);
                setTotal(0);
            }
        } catch (error) {
            message.error(
                error?.response?.data?.error ||
                error?.message ||
                'Unable to load model images'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDropdowns();
    }, []);

    useEffect(() => {
        fetchModelImages(page, searchText);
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
        setImageFiles([]);
        setExistingImages([]);

        setSelectedBrandId(null);
        setSelectedBodyTypeId(null);

        form.resetFields();

        form.setFieldsValue({
            color_code: '#FF0000'
        });

        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditingRecord(record);

        setImageFiles([]);

        setExistingImages(
            Array.isArray(record.images)
                ? record.images
                : []
        );

        setSelectedBrandId(record.brand_id);
        setSelectedBodyTypeId(record.body_type_id);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type_id: record.body_type_id,
            model_id: record.model_id,
            color_code: record.color_code || '#FF0000'
        });

        setModalOpen(true);
    };

    const getSelectedNames = (values) => {
        const selectedBrand = brands.find(
            (item) =>
                Number(getBrandId(item)) ===
                Number(values.brand_id)
        );

        const selectedBodyType = bodyTypes.find(
            (item) =>
                Number(getBodyTypeId(item)) ===
                Number(values.body_type_id)
        );

        const selectedModel = models.find(
            (item) =>
                Number(getModelId(item)) ===
                Number(values.model_id)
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
            const actualFiles = imageFiles
                .map((file) => file.originFileObj || file)
                .filter((file) => file instanceof File);

            if (!editingRecord && actualFiles.length === 0) {
                message.warning('Please select at least one image');
                return;
            }

            const names = getSelectedNames(values);

            if (
                !names.brand_name ||
                !names.body_type_name ||
                !names.model_name
            ) {
                message.error('Unable to get selected names');
                return;
            }

            const payload = {
                ...values,
                ...names,
                brand_id: Number(values.brand_id),
                body_type_id: Number(values.body_type_id),
                model_id: Number(values.model_id),
                color_code: values.color_code
            };

            setSaving(true);

            let response;

            if (editingRecord) {
                response = await updateModelImage(
                    getRecordId(editingRecord),
                    payload,
                    actualFiles
                );
            } else {
                response = await addModelImage(
                    payload,
                    actualFiles
                );
            }

            if (response?.result === '1') {
                message.success(
                    response.message || 'Saved successfully'
                );

                setModalOpen(false);
                form.resetFields();

                setImageFiles([]);
                setExistingImages([]);

                fetchModelImages(page, searchText);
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
                error?.response?.data?.message ||
                error?.message ||
                'Something went wrong'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (record) => {
        try {
            const response = await deleteModelImage(
                getRecordId(record)
            );

            if (response?.result === '1') {
                message.success('Deleted successfully');

                fetchModelImages(page, searchText);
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
        fetchModelImages(1, searchText);
    };

    const handleRefresh = () => {
        setSearchText('');
        setPage(1);

        fetchModelImages(1, '');
        loadDropdowns();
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
            title: 'Color Code',
            dataIndex: 'color_code',
            key: 'color_code',
            render: (color) => (
                <Tag>{color || '-'}</Tag>
            )
        },
        {
            title: 'Images',
            dataIndex: 'images',
            key: 'images',
            render: (images) => (
                <Space wrap>
                    {(images || []).slice(0, 4).map((image, index) => (
                        <Image
                            key={index}
                            src={image}
                            width={55}
                            height={45}
                            className="rounded object-cover"
                        />
                    ))}

                    {(images || []).length > 4 && (
                        <Tag>+{images.length - 4}</Tag>
                    )}
                </Space>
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
                title="Model Images"
                extra={
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openAddModal}
                    >
                        Add Model Image
                    </Button>
                }
            >
                <Row gutter={[12, 12]} className="mb-4">
                    <Col xs={24} sm={12} md={8}>
                        <Input
                            placeholder="Search brand, body type, model"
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
                        ? 'Edit Model Image'
                        : 'Add Model Image'
                }
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={() => form.submit()}
                confirmLoading={saving}
                okText={editingRecord ? 'Update' : 'Add'}
                width={750}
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

                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Color Code"
                                name="color_code"
                                rules={[
                                    {
                                        required: true,
                                        message: 'Please enter color code'
                                    }
                                ]}
                            >
                                <Input
                                    placeholder="#FF0000"
                                />
                            </Form.Item>
                        </Col>

                        <Col span={24}>
                            <Form.Item label="Upload Images">
                                <Upload
                                    accept="image/*"
                                    multiple
                                    listType="picture-card"
                                    beforeUpload={() => false}
                                    fileList={imageFiles}
                                    onChange={({ fileList }) => {
                                        setImageFiles(fileList);
                                    }}
                                    onRemove={(file) => {
                                        setImageFiles((previous) =>
                                            previous.filter(
                                                (item) => item.uid !== file.uid
                                            )
                                        );

                                        return true;
                                    }}
                                >
                                    <div>
                                        <UploadOutlined />
                                        <div className="mt-2">
                                            Upload
                                        </div>
                                    </div>
                                </Upload>
                            </Form.Item>
                        </Col>

                        {existingImages.length > 0 && (
                            <Col span={24}>
                                <Form.Item label="Existing Images">
                                    <Space wrap>
                                        {existingImages.map((image, index) => (
                                            <Image
                                                key={index}
                                                src={image}
                                                width={90}
                                                height={75}
                                                className="rounded object-cover"
                                            />
                                        ))}
                                    </Space>
                                </Form.Item>
                            </Col>
                        )}
                    </Row>
                </Form>
            </Modal>
        </div>
    );
};

export default ModelImages;
