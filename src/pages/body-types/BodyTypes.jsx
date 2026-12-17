
import { useEffect, useState } from 'react';

import {
    Card,
    Button,
    Table,
    Input,
    Modal,
    Form,
    Select,
    Popconfirm,
    Image,
    message,
    Empty,
    Upload,
    Tag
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

import {
    getBodyTypes,
    addBodyType,
    updateBodyType,
    deleteBodyType,
    uploadBodyTypeCSV
} from '../../services/bodyTypeService';

const BodyTypes = () => {

    const [form] = Form.useForm();

    const [bodyTypes, setBodyTypes] = useState([]);

    const [brands, setBrands] = useState([]);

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

    const [bodyTypeImage, setBodyTypeImage] = useState(null);

    const [existingImage, setExistingImage] = useState('');

    const [csvFile, setCsvFile] = useState(null);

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

                message.error(response.error || 'Unable to fetch brands');

            }

        } catch (error) {

            message.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Brand fetching failed'
            );

        }

    };

    const fetchBodyTypes = async (
        currentPage = page,
        search = searchText
    ) => {

        try {

            setLoading(true);

            const response = await getBodyTypes({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {

                setBodyTypes(response.data || []);

                setPagination({
                    limit: response.limit || 10,
                    recCnt: response.recCnt || 0,
                    totalPages: response.totalPages || 0,
                    nxtpage: response.nxtpage || 0
                });

            } else {

                setBodyTypes([]);

                setPagination({
                    limit: 10,
                    recCnt: 0,
                    totalPages: 0,
                    nxtpage: 0
                });

            }

        } catch (error) {

            message.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Body type fetching failed'
            );

            setBodyTypes([]);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        fetchBrands();

    }, []);

    useEffect(() => {

        const timer = setTimeout(() => {

            fetchBodyTypes(page, searchText);

        }, 400);

        return () => clearTimeout(timer);

    }, [page, searchText]);

    const openAddModal = () => {

        setEditId(null);

        setBodyTypeImage(null);

        setExistingImage('');

        form.resetFields();

        setModalOpen(true);

    };

    const openEditModal = (record) => {

        setEditId(record.id);

        setBodyTypeImage(null);

        setExistingImage(record.image || '');

        form.setFieldsValue({
            brand_id: Number(record.brand_id),
            body_type: record.body_type
        });

        setModalOpen(true);

    };

    const closeModal = () => {

        setModalOpen(false);

        setEditId(null);

        setBodyTypeImage(null);

        setExistingImage('');

        form.resetFields();

    };

    const handleSubmit = async (values) => {

        const selectedBrand = brands.find(
            brand =>
                Number(brand.brand_id) === Number(values.brand_id)
        );

        if (!selectedBrand) {

            message.error('Please select a valid brand');

            return;

        }

        const submitValues = {
            ...values,
            brand_name: selectedBrand.brand_name
        };

        try {

            setSaveLoading(true);

            let response;

            if (editId) {

                response = await updateBodyType(
                    editId,
                    submitValues,
                    bodyTypeImage
                );

            } else {

                response = await addBodyType(
                    submitValues,
                    bodyTypeImage
                );

            }

            if (response.result === '1') {

                message.success(
                    response.message || 'Body type saved successfully'
                );

                closeModal();

                setPage(1);

                setSearchText('');

                fetchBodyTypes(1, '');

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'Operation failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Something went wrong'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleDelete = async (id) => {

        try {

            const response = await deleteBodyType(id);

            if (response.result === '1') {

                message.success(
                    response.message || 'Body type deleted successfully'
                );

                const nextPage =
                    bodyTypes.length === 1 && page > 1
                        ? page - 1
                        : page;

                setPage(nextPage);

                fetchBodyTypes(nextPage, searchText);

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'Delete failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'Delete failed'
            );

        }

    };

    const handleCsvUpload = async () => {

        if (!csvFile) {

            message.warning('Please select CSV file');

            return;

        }

        try {

            setSaveLoading(true);

            const response = await uploadBodyTypeCSV(csvFile);

            if (response.result === '1') {

                const uploadData = response.data || {};

                message.success(
                    `${uploadData.inserted_count || 0} body types uploaded successfully`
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

                fetchBodyTypes(1, '');

            } else {

                message.error(
                    response.error ||
                    response.message ||
                    'CSV upload failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error ||
                error.response?.data?.message ||
                'CSV upload failed'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleRefresh = () => {

        setSearchText('');

        setPage(1);

        if (page === 1 && searchText === '') {

            fetchBodyTypes(1, '');

        }

    };

    const columns = [

        {
            title: 'S.No',
            key: 'sno',
            width: 80,

            render: (_, record, index) => {

                return (page - 1) * pagination.limit + index + 1;

            }

        },

        {
            title: 'Brand Name',
            dataIndex: 'brand_name',
            key: 'brand_name'
        },

        {
            title: 'Body Type',
            dataIndex: 'body_type',
            key: 'body_type',

            render: (bodyType) => (

                <span className="font-medium text-gray-800">
                    {bodyType}
                </span>

            )

        },

        {
            title: 'Image',
            dataIndex: 'image',
            key: 'image',

            render: (image) => (

                image ? (

                    <Image
                        src={image}
                        alt="Body Type"
                        width={65}
                        height={45}
                        className="rounded-lg object-cover"
                    />

                ) : (

                    <Tag color="default">
                        No Image
                    </Tag>

                )

            )

        },

        {
            title: 'Actions',
            key: 'actions',
            width: 150,

            render: (_, record) => (

                <div className="flex items-center gap-2">

                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete Body Type"
                        description="Are you sure you want to delete?"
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
                            Body Type Management
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage car body types
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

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
                            onClick={openAddModal}
                        >
                            Add Body Type
                        </Button>

                    </div>

                </div>

                <div className="mb-5 max-w-md">

                    <Input
                        placeholder="Search brand or body type"
                        prefix={<SearchOutlined />}
                        value={searchText}
                        allowClear
                        size="large"
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setPage(1);
                        }}
                    />

                </div>

                <Table
                    columns={columns}
                    dataSource={bodyTypes}
                    rowKey="id"
                    loading={loading}
                    locale={{
                        emptyText: (
                            <Empty description="No Body Types Found" />
                        )
                    }}
                    pagination={{
                        current: page,
                        pageSize: pagination.limit,
                        total: pagination.recCnt,
                        showSizeChanger: false,
                        onChange: (currentPage) => {
                            setPage(currentPage);
                        },
                        showTotal: (total) =>
                            `Total ${total} body types`
                    }}
                    scroll={{ x: 700 }}
                />

            </Card>

            <Modal
                title={editId ? 'Edit Body Type' : 'Add Body Type'}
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
                        label="Select Brand"
                        name="brand_id"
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
                            options={brands.map(brand => ({
                                value: Number(brand.brand_id),
                                label: brand.brand_name
                            }))}
                        />

                    </Form.Item>

                    <Form.Item
                        label="Body Type"
                        name="body_type"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter body type'
                            }
                        ]}
                    >

                        <Input
                            placeholder="Enter Body Type"
                            size="large"
                        />

                    </Form.Item>

                    <Form.Item label="Body Type Image">

                        <Upload
                            accept="image/*"
                            maxCount={1}
                            beforeUpload={(file) => {

                                setBodyTypeImage(file);

                                return false;

                            }}
                            onRemove={() => {

                                setBodyTypeImage(null);

                            }}
                        >

                            <Button icon={<UploadOutlined />}>
                                Select Image
                            </Button>

                        </Upload>

                        {existingImage && !bodyTypeImage && (

                            <div className="mt-3">

                                <p className="mb-2 text-sm text-gray-500">
                                    Existing Image
                                </p>

                                <Image
                                    src={existingImage}
                                    alt="Existing Body Type"
                                    width={100}
                                    height={70}
                                    className="rounded-lg object-cover"
                                />

                            </div>

                        )}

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
                            {editId ? 'Update' : 'Add'}
                        </Button>

                    </div>

                </Form>

            </Modal>

            <Modal
                title="Upload Body Type CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCsvUpload}
                confirmLoading={saveLoading}
                okText="Upload"
            >

                <div className="space-y-4">

                    <p className="text-sm text-gray-600">
                        Select a CSV file with brand_name and body_type columns.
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
                            brand_name,body_type
                            <br />
                            TATA,SUV
                            <br />
                            Maruti,Hatchback
                        </code>

                    </div>

                </div>

            </Modal>

        </div>

    );

};

export default BodyTypes;
