
import { useEffect, useState } from 'react';

import {
    Card,
    Button,
    Table,
    Input,
    Modal,
    Form,
    Select,
    Upload,
    Popconfirm,
    Tag,
    message,
    Empty
} from 'antd';

import {
    PlusOutlined,
    SearchOutlined,
    ReloadOutlined,
    EditOutlined,
    DeleteOutlined,
    UploadOutlined,
    InboxOutlined
} from '@ant-design/icons';

import {
    getBrands,
    addBrand,
    updateBrand,
    deleteBrand,
    uploadBrandCSV
} from '../../services/brandService';

const brandTypes = [
    { label: 'Popular Market Brands', value: 1 },
    { label: 'Premium & Luxury Brands', value: 2 },
    { label: 'Global Brands', value: 3 },
    { label: 'Electric Vehicle Brands', value: 4 }
];

const Brands = () => {

    const [form] = Form.useForm();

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

    const [brandLogo, setBrandLogo] = useState(null);

    const [existingLogo, setExistingLogo] = useState('');

    const [csvFile, setCsvFile] = useState(null);

    const fetchBrands = async (
        currentPage = page,
        search = searchText
    ) => {

        try {

            setLoading(true);

            const response = await getBrands({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {

                setBrands(response.data || []);

                setPagination({
                    limit: response.limit || 10,
                    recCnt: response.recCnt || 0,
                    totalPages: response.totalPages || 0,
                    nxtpage: response.nxtpage || 0
                });

            } else {

                setBrands([]);

                setPagination({
                    limit: 10,
                    recCnt: 0,
                    totalPages: 0,
                    nxtpage: 0
                });

            }

        } catch (error) {

            message.error(
                error.response?.data?.message || 'Unable to fetch brands'
            );

            setBrands([]);

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        const timer = setTimeout(() => {

            fetchBrands(page, searchText);

        }, 400);

        return () => clearTimeout(timer);

    }, [page, searchText]);

    const openAddModal = () => {

        setEditId(null);

        setBrandLogo(null);

        setExistingLogo('');

        form.resetFields();

        setModalOpen(true);

    };

    const openEditModal = (record) => {

        setEditId(record.brand_id);

        setBrandLogo(null);

        setExistingLogo(record.brand_logo || '');

        form.setFieldsValue({
            brand_name: record.brand_name,
            type: Number(record.type)
        });

        setModalOpen(true);

    };

    const closeModal = () => {

        setModalOpen(false);

        setEditId(null);

        setBrandLogo(null);

        setExistingLogo('');

        form.resetFields();

    };

    const handleSave = async (values) => {

        try {

            setSaveLoading(true);

            let response;

            if (editId) {

                response = await updateBrand(
                    editId,
                    values,
                    brandLogo
                );

            } else {

                response = await addBrand(
                    values,
                    brandLogo
                );

            }

            if (response.result === '1') {

                message.success(response.message || 'Brand saved successfully');

                closeModal();

                setPage(1);

                setSearchText('');

                fetchBrands(1, '');

            } else {

                message.error(response.message || 'Unable to save brand');

            }

        } catch (error) {

            message.error(
                error.response?.data?.message || 'Something went wrong'
            );

        } finally {

            setSaveLoading(false);

        }

    };

    const handleDelete = async (id) => {

        try {

            const response = await deleteBrand(id);

            if (response.result === '1') {

                message.success(response.message || 'Brand deleted successfully');

                const nextPage =
                    brands.length === 1 && page > 1
                        ? page - 1
                        : page;

                setPage(nextPage);

                fetchBrands(nextPage, searchText);

            } else {

                message.error(response.message || 'Unable to delete brand');

            }

        } catch (error) {

            message.error(
                error.response?.data?.message || 'Something went wrong'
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

            const response = await uploadBrandCSV(csvFile);

            if (response.result === '1') {

                message.success(response.message || 'CSV uploaded successfully');

                setCsvModalOpen(false);

                setCsvFile(null);

                setPage(1);

                setSearchText('');

                fetchBrands(1, '');

            } else {

                message.error(response.message || 'CSV upload failed');

            }

        } catch (error) {

            message.error(
                error.response?.data?.message || 'CSV upload failed'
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
            render: (_, record, index) =>
                (page - 1) * pagination.limit + index + 1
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
                        className="w-14 h-14 object-contain rounded-lg border border-gray-200 p-1"
                    />

                ) : (

                    <span className="text-gray-400">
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
                        {selectedType?.label || 'Unknown'}
                    </Tag>
                );

            }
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
                        title="Delete Brand"
                        description="Are you sure you want to delete this brand?"
                        onConfirm={() => handleDelete(record.brand_id)}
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

            <Card className="shadow-sm rounded-xl">

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">

                    <div>

                        <h2 className="text-2xl font-bold text-gray-800">
                            Brand Management
                        </h2>

                        <p className="text-gray-500 mt-1">
                            Manage car brands
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() => fetchBrands(page, searchText)}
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
                            onClick={openAddModal}
                        >
                            Add Brand
                        </Button>

                    </div>

                </div>

                <div className="mb-5">

                    <Input
                        prefix={<SearchOutlined />}
                        placeholder="Search brand name..."
                        allowClear
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setPage(1);
                        }}
                        className="max-w-md"
                        size="large"
                    />

                </div>

                <Table
                    rowKey="brand_id"
                    columns={columns}
                    dataSource={brands}
                    loading={loading}
                    locale={{
                        emptyText: (
                            <Empty description="No brands found" />
                        )
                    }}
                    scroll={{ x: 700 }}
                    pagination={{
                        current: page,
                        pageSize: pagination.limit,
                        total: pagination.recCnt,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} brands`,
                        onChange: (currentPage) => {
                            setPage(currentPage);
                        }
                    }}
                />

            </Card>

            <Modal
                title={editId ? 'Update Brand' : 'Add Brand'}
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

                        <Input
                            placeholder="Enter brand name"
                            size="large"
                        />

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
                            size="large"
                        />

                    </Form.Item>

                    <Form.Item label="Brand Logo">

                        <Upload
                            accept="image/*"
                            maxCount={1}
                            beforeUpload={(file) => {

                                setBrandLogo(file);

                                return false;

                            }}
                            onRemove={() => {

                                setBrandLogo(null);

                            }}
                            showUploadList
                        >

                            <Button icon={<UploadOutlined />}>
                                Select Brand Logo
                            </Button>

                        </Upload>

                        {existingLogo && !brandLogo && (

                            <img
                                src={existingLogo}
                                alt="Existing Logo"
                                className="w-20 h-20 object-contain mt-3 border rounded-lg p-2"
                            />

                        )}

                    </Form.Item>

                    <div className="flex justify-end gap-2 mt-6">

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
                title="Upload Brand CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCSVUpload}
                okText="Upload"
                confirmLoading={saveLoading}
            >

                <div className="mb-4 text-gray-500">
                    CSV file-la brand_name and type columns irukkanum.
                </div>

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

                    <p className="text-gray-400 text-sm">
                        CSV files only
                    </p>

                </Upload.Dragger>

            </Modal>

        </div>

    );

};

export default Brands;
