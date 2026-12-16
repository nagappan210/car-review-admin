
import { useEffect, useState } from 'react';

import {
    Card,
    Button,
    Table,
    Spin,
    Empty,
    message,
    Input,
    Form,
    Modal,
    Select,
    Popconfirm,
    Tag,
    Upload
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

const brandTypes = [
    { label: 'Popular Market Brands', value: 1 },
    { label: 'Premium & Luxury Brands', value: 2 },
    { label: 'Global Brands', value: 3 },
    { label: 'Electric Vehicle Brands', value: 4 }
];

const Brands = () => {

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

    const [form] = Form.useForm();

    const [modalOpen, setModalOpen] = useState(false);
    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editId, setEditId] = useState(null);
    const [brandLogo, setBrandLogo] = useState(null);
    const [csvFile, setCsvFile] = useState(null);

    const fetchBrands = async (
        requestedPage = page,
        requestedSearch = searchText
    ) => {

        try {

            setLoading(true);

            const response = await api.post('/brand', {
                status: 1,
                page: requestedPage,
                brand_name: requestedSearch.trim()
            });

            if (response.data.result === "1") {

                setBrands(response.data.data || []);

                setPagination({
                    limit: response.data.limit || 10,
                    recCnt: response.data.recCnt || 0,
                    totalPages: response.data.totalPages || 0,
                    nxtpage: response.data.nxtpage || 0
                });

            } else {

                setBrands([]);

                message.error(
                    response.data.error || 'Unable to fetch brands'
                );

            }

        } catch (error) {

            console.error('Brand API Error:', error);

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        const timer = setTimeout(() => {
            fetchBrands();
        }, 400);

        return () => clearTimeout(timer);

    }, [page, searchText]);

    const closeModal = () => {

        setModalOpen(false);
        form.resetFields();
        setBrandLogo(null);
        setEditId(null);

    };

    const handleAdd = () => {

        setEditId(null);
        form.resetFields();
        setBrandLogo(null);
        setModalOpen(true);

    };

    const handleEdit = (record) => {

        if (record.brand_id === undefined || record.brand_id === null) {
            message.error('Brand ID missing. Please check backend list API.');
            return;
        }

        setEditId(record.brand_id);

        form.setFieldsValue({
            brand_name: record.brand_name,
            type: Number(record.type)
        });

        setBrandLogo(null);
        setModalOpen(true);

    };

    const handleSave = async (values) => {

        try {

            setSaveLoading(true);

            const isEdit = editId !== null;

            const formData = new FormData();

            formData.append('status', isEdit ? 3 : 2);

            if (isEdit) {
                formData.append('id', editId);
            }

            formData.append('brand_name', values.brand_name.trim());
            formData.append('type', values.type);

            if (brandLogo) {
                formData.append('brand_logo', brandLogo);
            }

            console.log('Brand Save:', {
                status: isEdit ? 3 : 2,
                id: editId,
                brand_name: values.brand_name,
                type: values.type
            });

            const response = await api.post('/brand', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.result === "1") {

                message.success(response.data.message);

                closeModal();

                setSearchText('');
                setPage(1);

                fetchBrands(1, '');

            } else {

                message.error(
                    response.data.error || 'Unable to save brand'
                );

            }

        } catch (error) {

            console.error('Save Brand Error:', error);

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleDelete = async (id) => {

        try {

            setLoading(true);

            const formData = new FormData();

            formData.append('status', 4);
            formData.append('id', id);

            const response = await api.post('/brand', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.result === "1") {

                message.success(response.data.message);

                fetchBrands();

            } else {

                message.error(
                    response.data.error || 'Unable to delete brand'
                );

            }

        } catch (error) {

            console.error('Delete Brand Error:', error);

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

        } finally {

            setLoading(false);

        }

    };

    const handleCsvUpload = async () => {

        if (!csvFile) {
            message.error('Please select CSV file');
            return;
        }

        try {

            setSaveLoading(true);

            const formData = new FormData();

            formData.append('status', 5);
            formData.append('csv_file', csvFile);

            const response = await api.post('/brand', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.result === "1") {

                message.success(response.data.message);

                if (response.data.data?.errors?.length) {
                    console.log('CSV Upload Errors:', response.data.data.errors);
                }

                setCsvModalOpen(false);
                setCsvFile(null);

                setSearchText('');
                setPage(1);

                fetchBrands(1, '');

            } else {

                message.error(
                    response.data.error || 'CSV upload failed'
                );

            }

        } catch (error) {

            console.error('CSV Upload Error:', error);

            message.error(
                error.response?.data?.error || 'Something went wrong'
            );

        } finally {

            setSaveLoading(false);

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
            title: 'Brand Name',
            dataIndex: 'brand_name',
            key: 'brand_name'
        },

        {
            title: 'Brand Logo',
            dataIndex: 'brand_logo',
            key: 'brand_logo',

            render: (logo) => (

                logo ? (
                    <img
                        src={logo}
                        alt="Brand Logo"
                        className="w-12 h-12 object-contain"
                    />
                ) : (
                    <span className="text-slate-400">
                        No Logo
                    </span>
                )

            )

        },

        {
            title: 'Brand Type',
            dataIndex: 'type',
            key: 'type',

            render: (type) => {

                const selectedType = brandTypes.find(
                    item => item.value === Number(type)
                );

                return (
                    <Tag color="blue">
                        {selectedType?.label || '-'}
                    </Tag>
                );

            }

        },

        {
            title: 'Action',
            key: 'action',
            width: 180,

            render: (_, record) => (

                <div className="flex gap-2">

                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                    />

                    <Popconfirm
                        title="Delete Brand"
                        description="Are you sure you want to delete this brand?"
                        okText="Yes"
                        cancelText="No"
                        onConfirm={() => handleDelete(record.brand_id)}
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

        <div className="space-y-6">

            <div className="flex items-center justify-between flex-wrap gap-3">

                <div>

                    <h1 className="text-2xl font-bold text-slate-800">
                        Brand Management
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage all car brands
                    </p>

                </div>

                <div className="flex gap-2 flex-wrap">

                    <Button
                        icon={<ReloadOutlined />}
                        onClick={() => fetchBrands()}
                    >
                        Refresh
                    </Button>

                    <Button
                        icon={<UploadOutlined />}
                        onClick={() => setCsvModalOpen(true)}
                    >
                        CSV Upload
                    </Button>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={handleAdd}
                    >
                        Add Brand
                    </Button>

                </div>

            </div>

            <Card>

                <Spin spinning={loading}>

                    <div className="mb-5">

                        <Input
                            placeholder="Search brand name..."
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(e) => {
                                setSearchText(e.target.value);
                                setPage(1);
                            }}
                            allowClear
                            className="max-w-sm"
                        />

                    </div>

                    <Table
                        columns={columns}
                        dataSource={brands}
                        rowKey="id"
                        pagination={false}
                        locale={{
                            emptyText: (
                                <Empty description="No brands found" />
                            )
                        }}
                        scroll={{ x: 800 }}
                    />

                </Spin>

                <div className="flex justify-between items-center mt-5 flex-wrap gap-3">

                    <p className="text-sm text-slate-500">
                        Total Brands: {pagination.recCnt}
                    </p>

                    <div className="flex gap-2">

                        <Button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </Button>

                        <Button disabled>
                            {page} / {pagination.totalPages || 1}
                        </Button>

                        <Button
                            disabled={!pagination.nxtpage || loading}
                            onClick={() => setPage(pagination.nxtpage)}
                        >
                            Next
                        </Button>

                    </div>

                </div>

            </Card>

            <Modal
                title={editId !== null ? 'Edit Brand' : 'Add Brand'}
                open={modalOpen}
                onCancel={closeModal}
                footer={null}
                destroyOnHidden
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSave}
                >

                    <Form.Item
                        label="Brand Name"
                        name="brand_name"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter brand name'
                            }
                        ]}
                    >

                        <Input placeholder="Enter brand name" />

                    </Form.Item>

                    <Form.Item
                        label="Brand Type"
                        name="type"
                        rules={[
                            {
                                required: true,
                                message: 'Please select brand type'
                            }
                        ]}
                    >

                        <Select
                            placeholder="Select brand type"
                            options={brandTypes}
                        />

                    </Form.Item>

                    <Form.Item label="Brand Logo">

                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                setBrandLogo(e.target.files?.[0] || null);
                            }}
                        />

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
                            {editId !== null ? 'Update Brand' : 'Add Brand'}
                        </Button>

                    </div>

                </Form>

            </Modal>

            <Modal
                title="Upload Brand CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCsvUpload}
                okText="Upload"
                confirmLoading={saveLoading}
            >

                <p className="text-sm text-slate-500 mb-3">
                    CSV headers: brand_name,type
                </p>

                <p className="text-sm text-slate-500 mb-3">
                    Type values must match the brand type names.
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
                    fileList={csvFile ? [csvFile] : []}
                >

                    <Button icon={<UploadOutlined />}>
                        Select CSV File
                    </Button>

                </Upload>

            </Modal>

        </div>

    );

};

export default Brands;
