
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
    Empty
} from 'antd';

import {
    PlusOutlined,
    ReloadOutlined,
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    UploadOutlined
} from '@ant-design/icons';

import api from '../../services/api';

const BodyTypes = () => {

    const [bodyTypes, setBodyTypes] = useState([]);
    const [brands, setBrands] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);

    const [searchText, setSearchText] = useState('');
    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0
    });

    const [modalOpen, setModalOpen] = useState(false);
    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editId, setEditId] = useState(null);
    const [bodyTypeImage, setBodyTypeImage] = useState(null);
    const [csvFile, setCsvFile] = useState(null);

    const [form] = Form.useForm();

    const fetchBrands = async () => {

        try {

            const response = await api.post('/brand', {
                status: 1,
                page: 1,
                brand_name: ''
            });

            if (response.data.result === "1") {

                setBrands(response.data.data || []);

            } else {

                message.error(
                    response.data.error || 'Unable to fetch brands'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error || 'Brand fetching failed'
            );

        }
    };

    const fetchBodyTypes = async (
        currentPage = page,
        search = searchText
    ) => {

        setLoading(true);

        try {

            const response = await api.post('/body_type', {
                status: 1,
                page: currentPage,
                search_text: search
            });

            if (response.data.result === "1") {

                setBodyTypes(response.data.data || []);

                setPagination({
                    current: response.data.page || currentPage,
                    pageSize: response.data.limit || 10,
                    total: response.data.recCnt || 0
                });

            } else {

                setBodyTypes([]);

                message.error(
                    response.data.error || 'Body type fetching failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error || 'Body type fetching failed'
            );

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

        form.resetFields();

        setModalOpen(true);

    };

    const openEditModal = (record) => {

        setEditId(record.id);
        setBodyTypeImage(null);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type: record.body_type
        });

        setModalOpen(true);

    };

    const closeModal = () => {

        setModalOpen(false);
        setEditId(null);
        setBodyTypeImage(null);

        form.resetFields();

    };

    const handleSubmit = async (values) => {

        const selectedBrand = brands.find(
            brand => Number(brand.brand_id) === Number(values.brand_id)
        );

        if (!selectedBrand) {

            message.error('Please select a valid brand');

            return;

        }

        setSaveLoading(true);

        try {

            const formData = new FormData();

            formData.append('status', editId ? 3 : 2);

            formData.append('brand_id', values.brand_id);

            formData.append(
                'brand_name',
                selectedBrand.brand_name
            );

            formData.append(
                'body_type',
                values.body_type
            );

            if (editId) {

                formData.append('id', editId);

            }

            if (bodyTypeImage) {

                formData.append('icon', bodyTypeImage);

            }

            const response = await api.post(
                '/body_type',
                formData
            );

            if (response.data.result === "1") {

                message.success(response.data.message);

                closeModal();

                fetchBodyTypes(page, searchText);

            } else {

                message.error(
                    response.data.error || 'Operation failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

        } finally {

            setSaveLoading(false);

        }
    };

    const handleDelete = async (id) => {

        try {

            const response = await api.post('/body_type', {
                status: 4,
                id: id
            });

            if (response.data.result === "1") {

                message.success(response.data.message);

                if (bodyTypes.length === 1 && page > 1) {

                    setPage(page - 1);

                } else {

                    fetchBodyTypes(page, searchText);

                }

            } else {

                message.error(
                    response.data.error || 'Delete failed'
                );

            }

        } catch (error) {

            message.error(
                error.response?.data?.error || 'Delete failed'
            );

        }
    };

    const handleCsvUpload = async () => {

        if (!csvFile) {

            message.error('Please select CSV file');

            return;

        }

        setSaveLoading(true);

        try {

            const formData = new FormData();

            formData.append('status', 5);
            formData.append('csv_file', csvFile);

            const response = await api.post(
                '/body_type',
                formData
            );

            if (response.data.result === "1") {

                const uploadData = response.data.data;

                message.success(
                    `${uploadData.inserted_count} body types uploaded successfully`
                );

                if (uploadData.failed_count > 0) {

                    message.warning(
                        `${uploadData.failed_count} rows failed`
                    );

                    console.log(
                        'CSV Errors:',
                        uploadData.errors
                    );

                }

                setCsvModalOpen(false);
                setCsvFile(null);
                setPage(1);

                fetchBodyTypes(1, searchText);

            } else {

                message.error(
                    response.data.error || 'CSV upload failed'
                );

                console.log('CSV Upload Response:', response.data);

            }

        } catch (error) {

            message.error(
                error.response?.data?.error || 'CSV upload failed'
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

                return (page - 1) * 10 + index + 1;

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
            key: 'body_type'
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
                        className="rounded object-cover"
                    />

                ) : (

                    <span className="text-gray-400">
                        No Image
                    </span>

                )

            )
        },

        {
            title: 'Action',
            key: 'action',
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

        <div className="p-6">

            <Card className="shadow-sm">

                <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">

                    <div>

                        <h2 className="text-2xl font-semibold text-gray-800">
                            Body Types
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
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

                <div className="mb-5 max-w-sm">

                    <Input
                        placeholder="Search brand or body type"
                        prefix={<SearchOutlined />}
                        value={searchText}
                        allowClear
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
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: false,
                        onChange: (current) => setPage(current),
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
                                value: brand.brand_id,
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

                        <Input placeholder="Enter Body Type" />

                    </Form.Item>

                    <Form.Item label="Body Type Image">

                        <input
                            type="file"
                            accept="image/*"
                            className="block w-full rounded-lg border border-gray-300 p-2 text-sm"
                            onChange={(e) => {
                                setBodyTypeImage(
                                    e.target.files?.[0] || null
                                );
                            }}
                        />

                        <p className="mt-1 text-xs text-gray-500">
                            Select an image for this body type.
                        </p>

                    </Form.Item>

                    <div className="flex justify-end gap-2">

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

                <div className="space-y-3">

                    <p className="text-sm text-gray-600">
                        Select a CSV file with brand_name and body_type columns.
                    </p>

                    <input
                        type="file"
                        accept=".csv"
                        className="block w-full rounded-lg border border-gray-300 p-2 text-sm"
                        onChange={(e) => {
                            setCsvFile(
                                e.target.files?.[0] || null
                            );
                        }}
                    />

                    <div className="rounded-lg bg-gray-50 p-3">

                        <p className="text-sm font-medium mb-2">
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
