
import { useEffect, useState } from 'react';

import {
    Card,
    Button,
    Table,
    Modal,
    Form,
    Input,
    Select,
    Popconfirm,
    Upload,
    Empty,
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
    getVariants,
    addVariant,
    updateVariant,
    deleteVariant,
    uploadVariantCSV
} from '../../services/variantService';

const { Dragger } = Upload;

const Variants = () => {

    const [form] = Form.useForm();

    const selectedBrandId = Form.useWatch('brand_id', form);
    const selectedBodyTypeId = Form.useWatch('body_type_id', form);

    const [variants, setVariants] = useState([]);

    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);
    const [csvLoading, setCsvLoading] = useState(false);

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
    const [csvFile, setCsvFile] = useState(null);

    const filteredBodyTypes = bodyTypes.filter(
        item => Number(item.brand_id) === Number(selectedBrandId)
    );

    const filteredModels = models.filter(
        item =>
            Number(item.brand_id) === Number(selectedBrandId) &&
            Number(item.body_type_id) === Number(selectedBodyTypeId)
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
            }
        } catch (error) {
            message.error('Unable to load brands');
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
            }
        } catch (error) {
            message.error('Unable to load body types');
        }
    };

    const fetchModelsData = async () => {
        try {
            const response = await getModels({
                page: 1,
                limit: 100,
                search_text: ''
            });

            if (response.result === '1') {
                setModels(response.data || []);
            }
        } catch (error) {
            message.error('Unable to load models');
        }
    };

    const fetchVariants = async (
        currentPage = page,
        search = searchText
    ) => {
        setLoading(true);

        try {
            const response = await getVariants({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {
                setVariants(response.data || []);

                setPagination({
                    current: response.page || currentPage,
                    pageSize: response.limit || 10,
                    total: response.recCnt || 0
                });
            } else {
                setVariants([]);

                setPagination({
                    current: currentPage,
                    pageSize: 10,
                    total: 0
                });
            }
        } catch (error) {
            message.error('Unable to fetch variants');
            setVariants([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
        fetchBodyTypes();
        fetchModelsData();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchVariants(page, searchText);
        }, 400);

        return () => clearTimeout(timer);
    }, [page, searchText]);

    const openAddModal = () => {
        setEditId(null);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type_id: record.body_type_id,
            model_id: record.model_id,
            varient_name: record.varient_name,
            gear_type: record.gear_type,
            fuel_type: record.fuel_type,
            engeen_type: record.engeen_type,
            On_road_price: record.On_road_price
        });

        setModalOpen(true);
    };

    const handleSubmit = async (values) => {

        const selectedBrand = brands.find(
            item => Number(item.brand_id) === Number(values.brand_id)
        );

        const selectedBodyType = bodyTypes.find(
            item => Number(item.id) === Number(values.body_type_id)
        );

        const selectedModel = models.find(
            item => Number(item.id) === Number(values.model_id)
        );

        if (!selectedBrand || !selectedBodyType || !selectedModel) {
            message.error('Please select valid Brand, Body Type and Model');
            return;
        }

        const payload = {
            brand_id: Number(selectedBrand.brand_id),
            brand_name: selectedBrand.brand_name,

            body_type_id: Number(selectedBodyType.id),
            body_type_name: selectedBodyType.body_type,

            model_id: Number(selectedModel.id),
            model_name: selectedModel.model_name,

            varient_name: values.varient_name.trim(),
            gear_type: values.gear_type,
            fuel_type: values.fuel_type,
            engeen_type: values.engeen_type.trim(),
            On_road_price: values.On_road_price.trim()
        };

        setSaveLoading(true);

        try {
            const response = editId
                ? await updateVariant(editId, payload)
                : await addVariant(payload);

            if (response.result === '1') {
                message.success(response.message);

                setModalOpen(false);
                form.resetFields();
                setEditId(null);

                setPage(1);
                setSearchText('');

                await fetchVariants(1, '');
            } else {
                message.error(response.error || 'Something went wrong');
            }

        } catch (error) {
            message.error(
                error.response?.data?.error || 'Unable to save variant'
            );
        } finally {
            setSaveLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await deleteVariant(id);

            if (response.result === '1') {
                message.success(response.message);

                const nextPage =
                    variants.length === 1 && page > 1
                        ? page - 1
                        : page;

                setPage(nextPage);
                await fetchVariants(nextPage, searchText);
            } else {
                message.error(response.error || 'Unable to delete variant');
            }

        } catch (error) {
            message.error('Unable to delete variant');
        }
    };

    const handleCSVUpload = async () => {

        if (!csvFile) {
            message.warning('Please select CSV file');
            return;
        }

        setCsvLoading(true);

        try {
            const response = await uploadVariantCSV(csvFile);

            if (response.result === '1') {
                const uploadData = response.data || {};

                Modal.success({
                    title: response.message,
                    content: (
                        <div className="space-y-2">
                            <p>
                                Inserted: {uploadData.inserted_count || 0}
                            </p>

                            <p>
                                Failed: {uploadData.failed_count || 0}
                            </p>

                            {uploadData.errors?.length > 0 && (
                                <div className="max-h-48 overflow-y-auto">
                                    {uploadData.errors.map((error, index) => (
                                        <p
                                            key={index}
                                            className="text-red-500"
                                        >
                                            {error}
                                        </p>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                });

                setCsvModalOpen(false);
                setCsvFile(null);
                setPage(1);
                setSearchText('');

                await fetchVariants(1, '');

            } else {
                message.error(response.error || 'CSV upload failed');

                if (Array.isArray(response.data)) {
                    Modal.error({
                        title: 'CSV Upload Errors',
                        content: (
                            <div className="max-h-60 overflow-y-auto">
                                {response.data.map((error, index) => (
                                    <p key={index}>{error}</p>
                                ))}
                            </div>
                        )
                    });
                }
            }

        } catch (error) {
            message.error(
                error.response?.data?.error || 'CSV upload failed'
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
            render: (_, record, index) =>
                (pagination.current - 1) * pagination.pageSize + index + 1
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
            title: 'Variant',
            dataIndex: 'varient_name',
            key: 'varient_name'
        },
        {
            title: 'Gear Type',
            dataIndex: 'gear_type',
            key: 'gear_type'
        },
        {
            title: 'Fuel Type',
            dataIndex: 'fuel_type',
            key: 'fuel_type'
        },
        {
            title: 'Engine Type',
            dataIndex: 'engeen_type',
            key: 'engeen_type'
        },
        {
            title: 'On Road Price',
            dataIndex: 'On_road_price',
            key: 'On_road_price'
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
                        size="small"
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete this variant?"
                        description="Are you sure you want to delete?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button
                            danger
                            icon={<DeleteOutlined />}
                            size="small"
                        />
                    </Popconfirm>

                </div>
            )
        }
    ];

    const uploadProps = {
        accept: '.csv',
        maxCount: 1,

        beforeUpload: (file) => {
            const isCSV = file.name.toLowerCase().endsWith('.csv');

            if (!isCSV) {
                message.error('Please upload CSV file only');
                return Upload.LIST_IGNORE;
            }

            setCsvFile(file);
            return false;
        },

        onRemove: () => {
            setCsvFile(null);
        },

        fileList: csvFile
            ? [{
                uid: '-1',
                name: csvFile.name,
                status: 'done'
            }]
            : []
    };

    return (
        <div className="p-4 md:p-6 space-y-5">

            <Card className="shadow-sm">

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">
                            Car Variants
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Manage car variants and their specifications
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() => fetchVariants(page, searchText)}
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
                            Add Variant
                        </Button>

                    </div>

                </div>

            </Card>

            <Card className="shadow-sm">

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">

                    <h3 className="text-lg font-medium">
                        Variant List
                    </h3>

                    <Input
                        allowClear
                        prefix={<SearchOutlined />}
                        placeholder="Search brand, body type, model or variant..."
                        value={searchText}
                        className="md:max-w-sm"
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            setPage(1);
                        }}
                    />

                </div>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={variants}
                    loading={loading}
                    locale={{
                        emptyText: <Empty description="No variants found" />
                    }}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showSizeChanger: false,
                        showTotal: total => `Total ${total} variants`,
                        onChange: current => setPage(current)
                    }}
                    scroll={{ x: 1300 }}
                />

            </Card>

            <Modal
                title={editId ? 'Edit Variant' : 'Add Variant'}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                    setEditId(null);
                }}
                onOk={() => form.submit()}
                confirmLoading={saveLoading}
                okText={editId ? 'Update' : 'Add'}
                destroyOnHidden
                width={700}
            >

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    className="mt-5"
                >

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">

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
                                options={brands.map(item => ({
                                    value: item.brand_id,
                                    label: item.brand_name
                                }))}
                                onChange={() => {
                                    form.setFieldsValue({
                                        body_type_id: undefined,
                                        model_id: undefined
                                    });
                                }}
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
                                showSearch
                                placeholder="Select Body Type"
                                optionFilterProp="label"
                                disabled={!selectedBrandId}
                                options={filteredBodyTypes.map(item => ({
                                    value: item.id,
                                    label: item.body_type
                                }))}
                                onChange={() => {
                                    form.setFieldsValue({
                                        model_id: undefined
                                    });
                                }}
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
                                showSearch
                                placeholder="Select Model"
                                optionFilterProp="label"
                                disabled={!selectedBodyTypeId}
                                options={filteredModels.map(item => ({
                                    value: item.id,
                                    label: item.model_name
                                }))}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Variant Name"
                            name="varient_name"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter variant name'
                                }
                            ]}
                        >
                            <Input placeholder="Enter variant name" />
                        </Form.Item>

                        <Form.Item
                            label="Gear Type"
                            name="gear_type"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please select gear type'
                                }
                            ]}
                        >
                            <Select placeholder="Select Gear Type">
                                <Select.Option value="Automatic">
                                    Automatic
                                </Select.Option>

                                <Select.Option value="Manual">
                                    Manual
                                </Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Fuel Type"
                            name="fuel_type"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please select fuel type'
                                }
                            ]}
                        >
                            <Select placeholder="Select Fuel Type">
                                <Select.Option value="Petrol">
                                    Petrol
                                </Select.Option>

                                <Select.Option value="Diesel">
                                    Diesel
                                </Select.Option>

                                <Select.Option value="CNG">
                                    CNG
                                </Select.Option>

                                <Select.Option value="Hybrid">
                                    Hybrid
                                </Select.Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Engine Type"
                            name="engeen_type"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter engine type'
                                }
                            ]}
                        >
                            <Input placeholder="Example: 1.2L Petrol" />
                        </Form.Item>

                        <Form.Item
                            label="On Road Price"
                            name="On_road_price"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter on road price'
                                }
                            ]}
                        >
                            <Input placeholder="Example: 5.50 - 7.20 Lakh" />
                        </Form.Item>

                    </div>

                </Form>

            </Modal>

            <Modal
                title="Upload Variant CSV"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile(null);
                }}
                onOk={handleCSVUpload}
                confirmLoading={csvLoading}
                okText="Upload"
                destroyOnHidden
            >

                <div className="space-y-4 mt-4">

                    <Dragger {...uploadProps}>

                        <p className="text-3xl text-blue-500">
                            <InboxOutlined />
                        </p>

                        <p className="font-medium">
                            Click or drag CSV file here
                        </p>

                        <p className="text-sm text-gray-500">
                            Upload your variant CSV file
                        </p>

                    </Dragger>

                    <div className="rounded-lg bg-gray-50 p-3">

                        <p className="font-medium text-gray-700 mb-2">
                            CSV Header Format
                        </p>

                        <p className="text-xs text-gray-600 break-all">
                            brand_name,body_type,model_name,varient_name,gear_type,fuel_type,engeen_type,on_road_price
                        </p>

                        <Button
                            type="link"
                            className="!px-0 mt-2"
                            onClick={() => {
                                const csv = [
                                    'brand_name,body_type,model_name,varient_name,gear_type,fuel_type,engeen_type,on_road_price',
                                    'TATA,Hatchbacks,Tiago,XT,Manual,Petrol,1.2L,6.50 Lakh'
                                ].join('\n');

                                const blob = new Blob([csv], {
                                    type: 'text/csv'
                                });

                                const url = URL.createObjectURL(blob);
                                const link = document.createElement('a');

                                link.href = url;
                                link.download = 'variant_sample.csv';
                                link.click();

                                URL.revokeObjectURL(url);
                            }}
                        >
                            Download Sample CSV
                        </Button>

                    </div>

                </div>

            </Modal>

        </div>
    );
};

export default Variants;
