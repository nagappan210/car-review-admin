
import { useEffect, useState } from 'react';

import {
    Form,
    Input,
    Button,
    Modal,
    Select,
    Upload,
    Table,
    Popconfirm,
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
    FilePdfOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getCarBrochures,
    addCarBrochure,
    updateCarBrochure,
    deleteCarBrochure
} from '../../services/carBrochureService';

const { Option } = Select;

const getList = (response) => {
    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.data?.data)) {
        return response.data.data;
    }

    return [];
};

const getItemId = (item) => item.id ?? item.brand_id ?? item.body_type_id ?? item.model_id;

const CarBrochures = () => {
    const [form] = Form.useForm();

    const [data, setData] = useState([]);
    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);

    const [brochureFile, setBrochureFile] = useState([]);
    const [currentBrochure, setCurrentBrochure] = useState('');

    const [searchText, setSearchText] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const selectedBrandId = Form.useWatch('brand_id', form);
    const selectedBodyTypeId = Form.useWatch('body_type_id', form);

    const filteredBodyTypes = bodyTypes.filter(
        (item) =>
            Number(item.brand_id) === Number(selectedBrandId)
    );

    const filteredModels = models.filter(
        (item) =>
            Number(item.brand_id) === Number(selectedBrandId) &&
            Number(item.body_type_id) === Number(selectedBodyTypeId)
    );

    const fetchDropdownData = async () => {
        try {
            const [brandResponse, bodyResponse, modelResponse] =
                await Promise.all([
                    getBrands({ page: 1, limit: 100 }),
                    getBodyTypes({ page: 1, limit: 100 }),
                    getModels({ page: 1, limit: 100 })
                ]);

            setBrands(getList(brandResponse));
            setBodyTypes(getList(bodyResponse));
            setModels(getList(modelResponse));

        } catch (error) {
            message.error('Dropdown data loading failed');
        }
    };

    const fetchCarBrochures = async (
        currentPage = page,
        search = appliedSearch
    ) => {
        try {
            setLoading(true);

            const response = await getCarBrochures({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {
                setData(response.data || []);
                setTotal(response.recCnt || 0);
            } else {
                setData([]);
                setTotal(0);
                message.error(response.error || 'Data loading failed');
            }

        } catch (error) {
            message.error(
                error.response?.data?.error || 'Something went wrong'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDropdownData();
    }, []);

    useEffect(() => {
        fetchCarBrochures(page, appliedSearch);
    }, [page, appliedSearch]);

    const handleSearch = () => {
        setPage(1);
        setAppliedSearch(searchText.trim());
    };

    const handleRefresh = () => {
        setSearchText('');
        setAppliedSearch('');
        setPage(1);

        if (page === 1 && appliedSearch === '') {
            fetchCarBrochures(1, '');
        }
    };

    const openAddModal = () => {
        setEditId(null);
        setCurrentBrochure('');
        setBrochureFile([]);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);
        setCurrentBrochure(record.brochure || '');
        setBrochureFile([]);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type_id: record.body_type_id,
            model_id: record.model_id
        });

        setModalOpen(true);
    };

    const handleBrandChange = () => {
        form.setFieldsValue({
            body_type_id: undefined,
            model_id: undefined
        });
    };

    const handleBodyTypeChange = () => {
        form.setFieldsValue({
            model_id: undefined
        });
    };

    const handleSubmit = async (values) => {
        try {
            setSubmitLoading(true);

            const brochure = brochureFile[0]?.originFileObj || null;

            let response;

            if (editId) {
                response = await updateCarBrochure(
                    editId,
                    values,
                    brochure
                );
            } else {
                response = await addCarBrochure(
                    values,
                    brochure
                );
            }

            if (response.result === '1') {
                message.success(response.message);

                setModalOpen(false);
                setEditId(null);
                setBrochureFile([]);
                setCurrentBrochure('');
                form.resetFields();

                fetchCarBrochures(page, appliedSearch);
            } else {
                message.error(response.error || 'Operation failed');
            }

        } catch (error) {
            message.error(
                error.response?.data?.error || 'Something went wrong'
            );
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await deleteCarBrochure(id);

            if (response.result === '1') {
                message.success(response.message);
                fetchCarBrochures(page, appliedSearch);
            } else {
                message.error(response.error || 'Delete failed');
            }

        } catch (error) {
            message.error(
                error.response?.data?.error || 'Delete failed'
            );
        }
    };

    const handleModalCancel = () => {
        setModalOpen(false);
        setEditId(null);
        setBrochureFile([]);
        setCurrentBrochure('');
        form.resetFields();
    };

    const columns = [
        {
            title: 'S.No',
            key: 'sno',
            width: 80,
            render: (_, __, index) => (page - 1) * 10 + index + 1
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
            title: 'Brochure',
            dataIndex: 'brochure',
            key: 'brochure',
            render: (brochure) =>
                brochure ? (
                    <a
                        href={brochure}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                    >
                        <FilePdfOutlined />
                        View Brochure
                    </a>
                ) : (
                    <Tag color="default">No Brochure</Tag>
                )
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 130,
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete this brochure?"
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

            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Car Brochures
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage car model brochures
                    </p>
                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openAddModal}
                    className="h-10"
                >
                    Add Car Brochure
                </Button>

            </div>

            <div className="mb-5 flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm md:flex-row">

                <Input
                    placeholder="Search brand, body type, model..."
                    prefix={<SearchOutlined />}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onPressEnter={handleSearch}
                    className="md:max-w-xs"
                    allowClear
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

            <div className="rounded-lg bg-white p-4 shadow-sm">

                <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="id"
                    loading={loading}
                    scroll={{ x: 900 }}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total,
                        showSizeChanger: false,
                        showTotal: (total) => `Total ${total} records`,
                        onChange: (currentPage) => setPage(currentPage)
                    }}
                />

            </div>

            <Modal
                title={
                    editId
                        ? 'Edit Car Brochure'
                        : 'Add Car Brochure'
                }
                open={modalOpen}
                onCancel={handleModalCancel}
                footer={null}
                width={650}
                destroyOnClose
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    className="mt-5"
                >

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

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
                                placeholder="Select Brand"
                                showSearch
                                optionFilterProp="label"
                                onChange={handleBrandChange}
                                options={brands.map((item) => ({
                                    value: Number(getItemId(item)),
                                    label: item.brand_name || item.name
                                }))}
                            />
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
                                placeholder="Select Body Type"
                                disabled={!selectedBrandId}
                                showSearch
                                optionFilterProp="label"
                                onChange={handleBodyTypeChange}
                                options={filteredBodyTypes.map((item) => ({
                                    value: Number(getItemId(item)),
                                    label:
                                        item.body_type_name ||
                                        item.body_type
                                }))}
                            />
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
                                placeholder="Select Model"
                                disabled={!selectedBodyTypeId}
                                showSearch
                                optionFilterProp="label"
                                options={filteredModels.map((item) => ({
                                    value: Number(getItemId(item)),
                                    label: item.model_name
                                }))}
                            />
                        </Form.Item>

                    </div>

                    <Form.Item
                        label="Upload Brochure"
                        required={!editId}
                    >

                        <Upload
                            accept=".pdf,application/pdf"
                            maxCount={1}
                            fileList={brochureFile}
                            beforeUpload={() => false}
                            onChange={({ fileList }) => {
                                setBrochureFile(fileList.slice(-1));
                            }}
                            onRemove={() => {
                                setBrochureFile([]);
                            }}
                        >
                            {brochureFile.length === 0 && (
                                <Button icon={<UploadOutlined />}>
                                    Choose Brochure PDF
                                </Button>
                            )}
                        </Upload>

                        {currentBrochure && brochureFile.length === 0 && (
                            <div className="mt-3">
                                <a
                                    href={currentBrochure}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 text-blue-600"
                                >
                                    <FilePdfOutlined />
                                    View Current Brochure
                                </a>
                            </div>
                        )}

                        <p className="mt-2 text-xs text-gray-500">
                            PDF file mattum upload pannu.
                            Edit pannumbodhu new file select pannala na
                            existing brochure retain aagum.
                        </p>

                    </Form.Item>

                    <div className="mt-6 flex justify-end gap-3">

                        <Button onClick={handleModalCancel}>
                            Cancel
                        </Button>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={submitLoading}
                        >
                            {editId ? 'Update' : 'Add'}
                        </Button>

                    </div>

                </Form>

            </Modal>

        </div>
    );
};

export default CarBrochures;
