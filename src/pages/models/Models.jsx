
import { useEffect, useState } from 'react';

import {
    Form,
    message,
    Card,
    Button,
    Modal,
    Select,
    Input,
    Table,
    Popconfirm,
    Upload,
    Empty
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

import {
    getModels,
    addModel,
    updateModel,
    deleteModel,
    uploadModelCSV
} from '../../services/modelService';

const Models = () => {

    const [form] = Form.useForm();

    const selectedBrandId = Form.useWatch('brand_id', form);

    const [models, setModels] = useState([]);

    const [brands, setBrands] = useState([]);

    const [bodyTypes, setBodyTypes] = useState([]);

    const [loading, setLoading] = useState(false);

    const [saveLoading, setSaveLoading] = useState(false);

    const [searchText, setSearchText] = useState('');

    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        limit: 10,
        recCnt: 0,
        totalPages: 0,
        nxtpage: 0
    });

    const [modalOpen, setModalOpen] = useState(false);

    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editId, setEditId] = useState(null);

    const [csvFile, setCsvFile] = useState(null);

    const filteredBodyTypes = bodyTypes.filter(
        item => Number(item.brand_id) === Number(selectedBrandId)
    );

    const fetchBrands = async () => {

        try {

            const response = await getBrands({
                page: 1,
                limit: 100,
                search_text: ''
            });

            if (response.result === '1') {

                setBrands(response.data || []);

            } else {

                message.error(
                    response.error || 'Unable to fetch brands'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'Unable to fetch brands'
            );

        }

    };

    const fetchBodyTypes = async () => {

        try {

            const response = await getBodyTypes({
                page: 1,
                limit: 100,
                search_text: ''
            });

            if (response.result === '1') {

                setBodyTypes(response.data || []);

            } else {

                message.error(
                    response.error || 'Unable to fetch body types'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'Unable to fetch body types'
            );

        }

    };

    const fetchModels = async (
        currentPage = page,
        search = searchText
    ) => {

        try {

            setLoading(true);

            const response = await getModels({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {

                setModels(response.data || []);

                setPagination({
                    limit: response.limit || 10,
                    recCnt: response.recCnt || 0,
                    totalPages: response.totalPages || 0,
                    nxtpage: response.nxtpage || 0
                });

            } else {

                setModels([]);

                setPagination({
                    limit: 10,
                    recCnt: 0,
                    totalPages: 0,
                    nxtpage: 0
                });

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'Unable to fetch models'
            );

            setModels([]);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        fetchBrands();

        fetchBodyTypes();

    }, []);

    useEffect(() => {

        const timer = setTimeout(() => {

            fetchModels(page, searchText);

        }, 400);

        return () => clearTimeout(timer);

    }, [page, searchText]);

    const handleAdd = () => {

        setEditId(null);

        form.resetFields();

        setModalOpen(true);

    };

    const handleEdit = (record) => {

        setEditId(record.id);

        form.setFieldsValue({

            brand_id: Number(record.brand_id),

            body_type_id: Number(record.body_type_id),

            model_name: record.model_name,

            On_road_price: record.On_road_price

        });

        setModalOpen(true);

    };

    const closeModal = () => {

        setModalOpen(false);

        setEditId(null);

        form.resetFields();

    };

    const handleSubmit = async (values) => {

        const selectedBrand = brands.find(
            item => Number(item.brand_id) === Number(values.brand_id)
        );

        const selectedBodyType = bodyTypes.find(
            item =>
                Number(item.id) === Number(values.body_type_id) &&
                Number(item.brand_id) === Number(values.brand_id)
        );

        if (!selectedBrand) {

            message.error('Please select a valid brand');

            return;

        }

        if (!selectedBodyType) {

            message.error('Please select a valid body type');

            return;

        }

        const modelData = {

            brand_id: Number(values.brand_id),

            brand_name: selectedBrand.brand_name,

            body_type_id: Number(values.body_type_id),

            body_type_name: selectedBodyType.body_type,

            model_name: values.model_name.trim(),

            On_road_price: values.On_road_price.trim()

        };

        try {

            setSaveLoading(true);

            let response;

            if (editId) {

                response = await updateModel(editId, modelData);

            } else {

                response = await addModel(modelData);

            }

            if (response.result === '1') {

                message.success(
                    response.message || 'Model saved successfully'
                );

                closeModal();

                setPage(1);

                setSearchText('');

                fetchModels(1, '');

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'Model operation failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'Unable to save model'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleDelete = async (id) => {

        try {

            const response = await deleteModel(id);

            if (response.result === '1') {

                message.success(
                    response.message || 'Model deleted successfully'
                );

                const nextPage =
                    models.length === 1 && page > 1
                        ? page - 1
                        : page;

                setPage(nextPage);

                fetchModels(nextPage, searchText);

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'Model delete failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'Unable to delete model'
            );

        }

    };

    const handleCSVUpload = async () => {

        if (!csvFile) {

            message.warning('Please select CSV file');

            return;

        }

        try {

            setSaveLoading(true);

            const response = await uploadModelCSV(csvFile);

            if (response.result === '1') {

                const uploadData = response.data || {};

                message.success(
                    response.message || 'CSV uploaded successfully'
                );

                if (uploadData.failed_count > 0) {

                    Modal.info({
                        title: 'CSV Upload Details',
                        width: 600,
                        content: (
                            <div className="mt-3">

                                <p>
                                    Inserted: {uploadData.inserted_count || 0}
                                </p>

                                <p>
                                    Failed: {uploadData.failed_count || 0}
                                </p>

                                <pre className="mt-3 max-h-60 overflow-auto rounded-lg bg-gray-100 p-3 text-xs">
                                    {JSON.stringify(uploadData.errors || [], null, 2)}
                                </pre>

                            </div>
                        )
                    });

                }

                setCsvModalOpen(false);

                setCsvFile(null);

                setPage(1);

                setSearchText('');

                fetchModels(1, '');

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'CSV upload failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.message ||
                'CSV upload failed'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleRefresh = () => {

        setPage(1);

        setSearchText('');

        if (page === 1 && searchText === '') {

            fetchModels(1, '');

        }

    };

    const columns = [

        {
            title: 'S.No',
            key: 'sno',
            width: 80,

            render: (_, record, index) => (

                (page - 1) * pagination.limit + index + 1

            )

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
            title: 'Model Name',
            dataIndex: 'model_name',
            key: 'model_name'
        },

        {
            title: 'On Road Price',
            dataIndex: 'On_road_price',
            key: 'On_road_price'
        },

        {
            title: 'Actions',
            key: 'actions',
            width: 180,

            render: (_, record) => (

                <div className="flex flex-wrap gap-2">

                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    />

                    <Popconfirm
                        title="Delete Model"
                        description="Are you sure you want to delete this model?"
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

                <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                    <div>

                        <h2 className="text-2xl font-bold text-gray-800">
                            Model Management
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage car models
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <Input
                            placeholder="Search brand, body type, model..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => {
                                setSearchText(e.target.value);
                                setPage(1);
                            }}
                            className="w-full md:w-72"
                            allowClear
                        />

                        <Button
                            icon={<ReloadOutlined />}
                            onClick={handleRefresh}
                        >
                            Refresh
                        </Button>

                        <Button
                            icon={<UploadOutlined />}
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
                            onClick={handleAdd}
                        >
                            Add Model
                        </Button>

                    </div>

                </div>

                <Table
                    columns={columns}
                    dataSource={models}
                    rowKey="id"
                    loading={loading}
                    locale={{
                        emptyText: (
                            <Empty description="No Models Found" />
                        )
                    }}
                    pagination={{
                        current: page,
                        pageSize: pagination.limit,
                        total: pagination.recCnt,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} models`,
                        onChange: (currentPage) => {
                            setPage(currentPage);
                        }
                    }}
                    scroll={{ x: 900 }}
                />

            </Card>

            <Modal
                title={editId ? 'Edit Model' : 'Add Model'}
                open={modalOpen}
                onCancel={closeModal}
                footer={null}
                destroyOnHidden
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >

                    <Form.Item
                        name="brand_id"
                        label="Brand"
                        rules={[
                            {
                                required: true,
                                message: 'Please select brand'
                            }
                        ]}
                    >

                        <Select
                            placeholder="Select Brand"
                            showSearch
                            optionFilterProp="label"
                            options={brands.map(item => ({
                                value: Number(item.brand_id),
                                label: item.brand_name
                            }))}
                            onChange={() => {
                                form.setFieldValue('body_type_id', undefined);
                            }}
                        />

                    </Form.Item>

                    <Form.Item
                        name="body_type_id"
                        label="Body Type"
                        rules={[
                            {
                                required: true,
                                message: 'Please select body type'
                            }
                        ]}
                    >

                        <Select
                            placeholder="Select Body Type"
                            disabled={!selectedBrandId}
                            showSearch
                            optionFilterProp="label"
                            options={filteredBodyTypes.map(item => ({
                                value: Number(item.id),
                                label: item.body_type
                            }))}
                        />

                    </Form.Item>

                    <Form.Item
                        name="model_name"
                        label="Model Name"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter model name'
                            }
                        ]}
                    >

                        <Input
                            placeholder="Enter Model Name"
                            size="large"
                        />

                    </Form.Item>

                    <Form.Item
                        name="On_road_price"
                        label="On Road Price"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter on road price'
                            }
                        ]}
                    >

                        <Input
                            placeholder="Example: 4.99 - 6.95 Lakh"
                            size="large"
                        />

                    </Form.Item>

                    <div className="mt-6 flex justify-end gap-2">

                        <Button onClick={closeModal}>
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={saveLoading}
                        >
                            {editId ? 'Update' : 'Save'}
                        </Button>

                    </div>

                </Form>

            </Modal>

            <Modal
                title="Upload Model CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCSVUpload}
                confirmLoading={saveLoading}
                okText="Upload"
            >

                <div className="space-y-4">

                    <p className="text-sm text-gray-600">
                        Select a CSV file with the required model columns.
                    </p>

                    <Upload.Dragger
                        accept=".csv"
                        maxCount={1}
                        beforeUpload={(file) => {

                            setCsvFile(file);

                            return false;

                        }}
                        onRemove={() => setCsvFile(null)}
                    >

                        <p className="text-3xl text-blue-500">
                            <InboxOutlined />
                        </p>

                        <p className="font-medium">
                            Click or drag CSV file to upload
                        </p>

                        <p className="text-xs text-gray-400">
                            CSV files only
                        </p>

                    </Upload.Dragger>

                    <div className="rounded-lg bg-gray-50 p-3">

                        <p className="mb-2 text-sm font-medium">
                            CSV Format
                        </p>

                        <code className="text-xs text-gray-700">
                            brand_name,body_type,model_name,on_road_price
                            <br />
                            TATA,SUV,Harrier,15 - 25 Lakh
                            <br />
                            Maruti,Hatchback,Alto K10,4.99 - 6.95 Lakh
                        </code>

                    </div>

                </div>

            </Modal>

        </div>

    );

};

export default Models;
