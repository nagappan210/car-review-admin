
import { useEffect, useState } from 'react';
import {
    Form,
    Input,
    Button,
    Modal,
    Select,
    Upload,
    Table,
    Image,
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
    DeleteOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getInteriorAndExteriors,
    addInteriorAndExterior,
    updateInteriorAndExterior,
    deleteInteriorAndExterior
} from '../../services/interiorAndExteriorService';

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

const InteriorAndExteriors = () => {
    const [form] = Form.useForm();

    const [data, setData] = useState([]);
    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);

    const [imageFile, setImageFile] = useState([]);
    const [currentImage, setCurrentImage] = useState('');

    const [searchText, setSearchText] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');

    const [filterType, setFilterType] = useState('');
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const selectedBrandId = Form.useWatch('brand_id', form);
    const selectedBodyTypeId = Form.useWatch('body_type_id', form);

    const filteredBodyTypes = bodyTypes.filter(
        (item) => Number(item.brand_id) === Number(selectedBrandId)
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

    const fetchInteriorAndExteriors = async (
        currentPage = page,
        search = appliedSearch,
        type = filterType
    ) => {
        try {
            setLoading(true);

            const response = await getInteriorAndExteriors({
                page: currentPage,
                limit: 10,
                search_text: search,
                type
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
        fetchInteriorAndExteriors(page, appliedSearch, filterType);
    }, [page, appliedSearch, filterType]);

    const handleSearch = () => {
        setPage(1);
        setAppliedSearch(searchText.trim());
    };

    const handleRefresh = () => {
        setSearchText('');
        setAppliedSearch('');
        setFilterType('');
        setPage(1);

        if (
            page === 1 &&
            appliedSearch === '' &&
            filterType === ''
        ) {
            fetchInteriorAndExteriors(1, '', '');
        }
    };

    const openAddModal = () => {
        setEditId(null);
        setCurrentImage('');
        setImageFile([]);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);
        setCurrentImage(record.image || '');
        setImageFile([]);

        form.setFieldsValue({
            brand_id: record.brand_id,
            body_type_id: record.body_type_id,
            model_id: record.model_id,
            type: record.type,
            components: record.components,
            image_name: record.image_name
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

            const selectedBrand = brands.find(
                (item) => Number(item.id) === Number(values.brand_id)
            );

            const selectedBodyType = bodyTypes.find(
                (item) => Number(item.id) === Number(values.body_type_id)
            );

            const selectedModel = models.find(
                (item) => Number(item.id) === Number(values.model_id)
            );

            const formattedValues = {
                ...values,
                brand_name: selectedBrand?.brand_name || selectedBrand?.name || '',
                body_type_name:
                    selectedBodyType?.body_type_name ||
                    selectedBodyType?.body_type ||
                    '',
                model_name: selectedModel?.model_name || ''
            };

            const image = imageFile[0]?.originFileObj || null;

            let response;

            if (editId) {
                response = await updateInteriorAndExterior(
                    editId,
                    formattedValues,
                    image
                );
            } else {
                response = await addInteriorAndExterior(
                    formattedValues,
                    image
                );
            }

            if (response.result === '1') {
                message.success(response.message);

                setModalOpen(false);
                form.resetFields();
                setImageFile([]);
                setCurrentImage('');
                setEditId(null);

                fetchInteriorAndExteriors(page, appliedSearch, filterType);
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
            const response = await deleteInteriorAndExterior(id);

            if (response.result === '1') {
                message.success(response.message);
                fetchInteriorAndExteriors(page, appliedSearch, filterType);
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
        setImageFile([]);
        setCurrentImage('');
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
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render: (type) => (
                <Tag color={Number(type) === 1 ? 'blue' : 'purple'}>
                    {Number(type) === 1 ? 'Interior' : 'Exterior'}
                </Tag>
            )
        },
        {
            title: 'Components',
            dataIndex: 'components',
            key: 'components'
        },
        {
            title: 'Image Name',
            dataIndex: 'image_name',
            key: 'image_name'
        },
        {
            title: 'Image',
            dataIndex: 'image',
            key: 'image',
            render: (image) =>
                image ? (
                    <Image
                        src={image}
                        alt="Interior Exterior"
                        width={65}
                        height={50}
                        className="rounded object-cover"
                    />
                ) : (
                    <span className="text-gray-400">No Image</span>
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
                        title="Delete this record?"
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
                        Interior & Exterior
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage car interior and exterior images
                    </p>
                </div>

                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={openAddModal}
                    className="h-10"
                >
                    Add Interior & Exterior
                </Button>

            </div>

            <div className="mb-5 flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm md:flex-row">

                <Input
                    placeholder="Search brand, model, components..."
                    prefix={<SearchOutlined />}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onPressEnter={handleSearch}
                    className="md:max-w-xs"
                    allowClear
                />

                <Select
                    placeholder="Select Type"
                    value={filterType || undefined}
                    onChange={(value) => {
                        setPage(1);
                        setFilterType(value || '');
                    }}
                    allowClear
                    className="md:w-44"
                >
                    <Option value="1">Interior</Option>
                    <Option value="2">Exterior</Option>
                </Select>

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
                    scroll={{ x: 1100 }}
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
                        ? 'Edit Interior & Exterior'
                        : 'Add Interior & Exterior'
                }
                open={modalOpen}
                onCancel={handleModalCancel}
                footer={null}
                width={700}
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
                                    value: item.brand_id,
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
                                    value: item.id,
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
                                    value: item.id,
                                    label: item.model_name
                                }))}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Type"
                            name="type"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please select type'
                                }
                            ]}
                        >
                            <Select placeholder="Select Type">
                                <Option value={1}>Interior</Option>
                                <Option value={2}>Exterior</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Components"
                            name="components"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter components'
                                }
                            ]}
                        >
                            <Input placeholder="Enter Components" />
                        </Form.Item>

                        <Form.Item
                            label="Image Name"
                            name="image_name"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter image name'
                                }
                            ]}
                        >
                            <Input placeholder="Enter Image Name" />
                        </Form.Item>

                    </div>

                    <Form.Item
                        label="Upload Image"
                        required={!editId}
                    >
                        <Upload
                            accept="image/*"
                            maxCount={1}
                            fileList={imageFile}
                            beforeUpload={() => false}
                            onChange={({ fileList }) => {
                                setImageFile(fileList.slice(-1));
                            }}
                            onRemove={() => {
                                setImageFile([]);
                            }}
                        >
                            {imageFile.length === 0 && (
                                <Button icon={<UploadOutlined />}>
                                    Choose Image
                                </Button>
                            )}
                        </Upload>

                        {currentImage && imageFile.length === 0 && (
                            <div className="mt-3">
                                <p className="mb-2 text-sm text-gray-500">
                                    Current Image
                                </p>

                                <Image
                                    src={currentImage}
                                    alt="Current Image"
                                    width={100}
                                    height={80}
                                    className="rounded object-cover"
                                />
                            </div>
                        )}

                        <p className="mt-2 text-xs text-gray-500">
                            Add mode-la image required. Edit mode-la
                            image change panna mattum new image select pannu.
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

export default InteriorAndExteriors;
