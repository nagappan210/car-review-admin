
import { useEffect, useState } from 'react';
import {
    Button,
    Card,
    Empty,
    Form,
    Image,
    Input,
    Modal,
    Popconfirm,
    Select,
    Table,
    Upload,
    message
} from 'antd';

import {
    PlusOutlined,
    ReloadOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    UploadOutlined,
    InboxOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getOverviews,
    addOverview,
    updateOverview,
    deleteOverview,
    uploadOverviewCSV
} from '../../services/overviewService';

const Overviews = () => {
    const [form] = Form.useForm();

    const selectedBrandId = Form.useWatch('brand_id', form);
    const selectedBodyTypeId = Form.useWatch('body_type_id', form);

    const [overviews, setOverviews] = useState([]);
    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);

    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);

    const [iconFile, setIconFile] = useState(null);
    const [existingIcon, setExistingIcon] = useState('');

    const [csvFile, setCsvFile] = useState(null);
    const [csvLoading, setCsvLoading] = useState(false);

    const API_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '');

    const getImageUrl = (image) => {
        if (!image) return '';

        if (image.startsWith('http')) {
            return image;
        }

        return `${API_BASE_URL}/${image.replace(/^\/+/, '')}`;
    };

    const fetchOverviews = async (currentPage = page, search = searchText) => {
        try {
            setLoading(true);

            const response = await getOverviews({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {
                const resultData = response.data;

                if (Array.isArray(resultData)) {
                    setOverviews(resultData);
                    setTotalRecords(
                        response.recCnt ||
                        response.pagination?.recCnt ||
                        resultData.length
                    );
                } else {
                    setOverviews(resultData?.data || []);
                    setTotalRecords(
                        resultData?.recCnt ||
                        resultData?.totalRecords ||
                        0
                    );
                }
            } else {
                setOverviews([]);
                setTotalRecords(0);
            }
        } catch (error) {
            message.error(
                error.response?.data?.message || 'Failed to fetch overview'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchBrands = async () => {
        try {
            const response = await getBrands({
                page: 1,
                limit: 100
            });

            if (response.result === '1') {
                setBrands(response.data || []);
            }
        } catch (error) {
            message.error('Failed to fetch brands');
        }
    };

    const fetchBodyTypes = async () => {
        try {
            const response = await getBodyTypes({
                page: 1,
                limit: 100
            });

            if (response.result === '1') {
                setBodyTypes(response.data || []);
            }
        } catch (error) {
            message.error('Failed to fetch body types');
        }
    };

    const fetchModels = async () => {
        try {
            const response = await getModels({
                page: 1,
                limit: 100
            });

            if (response.result === '1') {
                setModels(response.data || []);
            }
        } catch (error) {
            message.error('Failed to fetch models');
        }
    };

    useEffect(() => {
        fetchOverviews(1, '');
        fetchBrands();
        fetchBodyTypes();
        fetchModels();
    }, []);

    const filteredBodyTypes = bodyTypes.filter(
        (item) => String(item.brand_id) === String(selectedBrandId)
    );

    const filteredModels = models.filter(
        (item) =>
            String(item.brand_id) === String(selectedBrandId) &&
            String(item.body_type_id) === String(selectedBodyTypeId)
    );

    const handleSearch = (value) => {
        setSearchText(value);
        setPage(1);
        fetchOverviews(1, value);
    };

    const openAddModal = () => {
        setEditId(null);
        setIconFile(null);
        setExistingIcon('');
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);

        setIconFile(null);
        setExistingIcon(record.icon || record.icons || '');

        form.setFieldsValue({
            brand_id: record.brand_id,
            brand_name: record.brand_name,
            body_type_id: record.body_type_id,
            body_type_name: record.body_type_name,
            model_id: record.model_id,
            model_name: record.model_name,
            fileds: record.fileds,
            values: record.values
        });

        setModalOpen(true);
    };

    const handleBrandChange = (value, option) => {
        form.setFieldsValue({
            brand_name: option.label,
            body_type_id: undefined,
            body_type_name: undefined,
            model_id: undefined,
            model_name: undefined
        });
    };

    const handleBodyTypeChange = (value, option) => {
        form.setFieldsValue({
            body_type_name: option.label,
            model_id: undefined,
            model_name: undefined
        });
    };

    const handleModelChange = (value, option) => {
        form.setFieldsValue({
            model_name: option.label
        });
    };

    const handleIconChange = (file) => {
        setIconFile(file);
        return false;
    };

    const handleSubmit = async (values) => {
        try {
            if (!editId && !iconFile) {
                message.error('Please select overview icon');
                return;
            }

            let response;

            if (editId) {
                response = await updateOverview(
                    editId,
                    values,
                    iconFile
                );
            } else {
                response = await addOverview(
                    values,
                    iconFile
                );
            }

            if (response.result === '1') {
                message.success(response.message || 'Overview saved successfully');

                setModalOpen(false);
                form.resetFields();
                setIconFile(null);
                setExistingIcon('');
                setEditId(null);

                fetchOverviews(page, searchText);
            } else {
                message.error(response.message || 'Something went wrong');
            }
        } catch (error) {
            message.error(
                error.response?.data?.message || 'Failed to save overview'
            );
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await deleteOverview(id);

            if (response.result === '1') {
                message.success(response.message || 'Overview deleted successfully');
                fetchOverviews(page, searchText);
            } else {
                message.error(response.message || 'Delete failed');
            }
        } catch (error) {
            message.error('Failed to delete overview');
        }
    };

    const handleCSVUpload = async () => {
        if (!csvFile) {
            message.error('Please select CSV file');
            return;
        }

        try {
            setCsvLoading(true);

            const response = await uploadOverviewCSV(csvFile);

            if (response.result === '1') {
                message.success(response.message || 'CSV uploaded successfully');
                setCsvFile(null);
                fetchOverviews(1, searchText);
            } else {
                message.error(response.message || 'CSV upload failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.message || 'CSV upload failed'
            );
        } finally {
            setCsvLoading(false);
        }
    };

    const columns = [
        {
            title: 'S.No',
            render: (_, record, index) => (page - 1) * 10 + index + 1
        },
        {
            title: 'Brand',
            dataIndex: 'brand_name'
        },
        {
            title: 'Body Type',
            dataIndex: 'body_type_name'
        },
        {
            title: 'Model',
            dataIndex: 'model_name'
        },
        {
            title: 'Fields',
            dataIndex: 'fileds'
        },
        {
            title: 'Values',
            dataIndex: 'values'
        },
        {
            title: 'Icon',
            render: (_, record) => {
                const image = record.icon || record.icons;

                return image ? (
                    <Image
                        src={getImageUrl(image)}
                        width={55}
                        height={55}
                        className="rounded-lg object-cover"
                    />
                ) : (
                    <span className="text-gray-400">No Image</span>
                );
            }
        },
        {
            title: 'Actions',
            render: (_, record) => (
                <div className="flex gap-2">
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete this overview?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                        />
                    </Popconfirm>
                </div>
            )
        }
    ];

    return (
        <div className="p-4 md:p-6">
            <Card className="rounded-xl shadow-sm">
                <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-800">
                            Car Overview
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage car overview details
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() => fetchOverviews(page, searchText)}
                        >
                            Refresh
                        </Button>

                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openAddModal}
                        >
                            Add Overview
                        </Button>
                    </div>
                </div>

                <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder="Search overview..."
                        className="md:max-w-sm"
                        value={searchText}
                        onChange={(e) => handleSearch(e.target.value)}
                    />

                    <div className="flex flex-wrap gap-2">
                        <Upload
                            accept=".csv"
                            maxCount={1}
                            beforeUpload={(file) => {
                                setCsvFile(file);
                                return false;
                            }}
                            onRemove={() => setCsvFile(null)}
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
                                Select CSV
                            </Button>
                        </Upload>

                        <Button
                            type="primary"
                            loading={csvLoading}
                            disabled={!csvFile}
                            onClick={handleCSVUpload}
                        >
                            Upload CSV
                        </Button>
                    </div>
                </div>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={overviews}
                    loading={loading}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total: totalRecords,
                        showSizeChanger: false,
                        onChange: (currentPage) => {
                            setPage(currentPage);
                            fetchOverviews(currentPage, searchText);
                        }
                    }}
                    locale={{
                        emptyText: <Empty description="No overview found" />
                    }}
                    scroll={{ x: 900 }}
                />
            </Card>

            <Modal
                title={editId ? 'Edit Overview' : 'Add Overview'}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                    setIconFile(null);
                    setExistingIcon('');
                    setEditId(null);
                }}
                footer={null}
                destroyOnHidden
                width={650}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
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
                            options={brands.map((item) => ({
                                value: item.brand_id,
                                label: item.brand_name
                            }))}
                            onChange={handleBrandChange}
                        />
                    </Form.Item>

                    <Form.Item
                        name="brand_name"
                        hidden
                    >
                        <Input />
                    </Form.Item>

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
                            options={filteredBodyTypes.map((item) => ({
                                value: item.id,
                                label: item.body_type
                            }))}
                            onChange={handleBodyTypeChange}
                        />
                    </Form.Item>

                    <Form.Item
                        name="body_type_name"
                        hidden
                    >
                        <Input />
                    </Form.Item>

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
                                value: item.id,
                                label: item.model_name
                            }))}
                            onChange={handleModelChange}
                        />
                    </Form.Item>

                    <Form.Item
                        name="model_name"
                        hidden
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label="Fields"
                        name="fileds"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter field name'
                            }
                        ]}
                    >
                        <Input placeholder="Example: Mileage" />
                    </Form.Item>

                    <Form.Item
                        label="Values"
                        name="values"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter field value'
                            }
                        ]}
                    >
                        <Input placeholder="Example: 20 kmpl" />
                    </Form.Item>

                    <Form.Item label="Overview Icon">
                        <Upload
                            accept="image/*"
                            maxCount={1}
                            beforeUpload={handleIconChange}
                            onRemove={() => setIconFile(null)}
                            fileList={
                                iconFile
                                    ? [{
                                        uid: '-1',
                                        name: iconFile.name,
                                        status: 'done'
                                    }]
                                    : []
                            }
                        >
                            <Button icon={<InboxOutlined />}>
                                Select Icon Image
                            </Button>
                        </Upload>

                        {existingIcon && !iconFile && (
                            <div className="mt-3">
                                <p className="mb-2 text-sm text-gray-500">
                                    Existing Icon
                                </p>
                                <Image
                                    src={getImageUrl(existingIcon)}
                                    width={80}
                                    height={80}
                                    className="rounded-lg object-cover"
                                />
                            </div>
                        )}

                        {iconFile && (
                            <p className="mt-2 text-sm text-green-600">
                                Selected: {iconFile.name}
                            </p>
                        )}
                    </Form.Item>

                    <div className="flex justify-end gap-2">
                        <Button
                            onClick={() => setModalOpen(false)}
                        >
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                        >
                            {editId ? 'Update' : 'Save'}
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default Overviews;
