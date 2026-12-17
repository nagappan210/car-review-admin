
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
    Upload,
    Popconfirm,
    Image,
    Space
} from 'antd';

import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    UploadOutlined,
    SearchOutlined,
    ReloadOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';
import { getBodyTypes } from '../../services/bodyTypeService';
import { getModels } from '../../services/modelService';

import {
    getSpecifications,
    addSpecification,
    updateSpecification,
    deleteSpecification,
    uploadSpecificationCSV
} from '../../services/specificationService';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || '';

const getImageUrl = (image) => {
    if (!image) return '';

    if (image.startsWith('http')) return image;

    return `${API_URL}/${image.replace(/^\/+/, '')}`;
};

const Specifications = () => {
    const [form] = Form.useForm();

    const [specifications, setSpecifications] = useState([]);
    const [brands, setBrands] = useState([]);
    const [bodyTypes, setBodyTypes] = useState([]);
    const [models, setModels] = useState([]);

    const [loading, setLoading] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editId, setEditId] = useState(null);

    const [searchText, setSearchText] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');

    const [page, setPage] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);

    const [iconFile, setIconFile] = useState(null);
    const [iconFileList, setIconFileList] = useState([]);
    const [csvFileList, setCsvFileList] = useState([]);

    const selectedBrandId = Form.useWatch('brand_id', form);
    const selectedBodyTypeId = Form.useWatch('body_type_id', form);

    const fetchSpecifications = async (
        currentPage = page,
        search = appliedSearch
    ) => {
        try {
            setLoading(true);

            const response = await getSpecifications({
                page: currentPage,
                limit: 10,
                search_text: search
            });

            if (response.result === '1') {
                setSpecifications(response.data || []);
                setTotalRecords(response.recCnt || 0);
            } else {
                setSpecifications([]);
                setTotalRecords(0);
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Unable to fetch specifications'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchDropdownData = async () => {
        try {
            const [brandResponse, bodyTypeResponse, modelResponse] =
                await Promise.all([
                    getBrands({ page: 1, limit: 100 }),
                    getBodyTypes({ page: 1, limit: 100 }),
                    getModels({ page: 1, limit: 100 })
                ]);

            setBrands(brandResponse.data || []);
            setBodyTypes(bodyTypeResponse.data || []);
            setModels(modelResponse.data || []);
        } catch (error) {
            message.error('Unable to load dropdown data');
        }
    };

    useEffect(() => {
        fetchDropdownData();
    }, []);

    useEffect(() => {
        fetchSpecifications(page, appliedSearch);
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
            fetchSpecifications(1, '');
        }
    };

    const openAddModal = () => {
        setEditId(null);
        setIconFile(null);
        setIconFileList([]);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);
        setIconFile(null);
        setIconFileList([]);

        form.setFieldsValue({
            brand_id: record.brand_id,
            brand_name: record.brand_name,
            body_type_id: record.body_type_id,
            body_type_name: record.body_type_name,
            model_id: record.model_id,
            model_name: record.model_name,
            fileds: record.fileds,
            sub_fileds: record.sub_fileds,
            values: record.values
        });

        setModalOpen(true);
    };

    const handleBrandChange = (value) => {
        const selectedBrand = brands.find(
            (item) =>
                Number(item.id ?? item.brand_id) === Number(value)
        );

        form.setFieldsValue({
            brand_name: selectedBrand?.brand_name || '',
            body_type_id: undefined,
            body_type_name: '',
            model_id: undefined,
            model_name: ''
        });
    };

    const handleBodyTypeChange = (value) => {
        const selectedBodyType = bodyTypes.find(
            (item) => Number(item.id) === Number(value)
        );

        form.setFieldsValue({
            body_type_name:
                selectedBodyType?.body_type_name ||
                selectedBodyType?.body_type ||
                '',
            model_id: undefined,
            model_name: ''
        });
    };

    const handleModelChange = (value) => {
        const selectedModel = models.find(
            (item) => Number(item.id) === Number(value)
        );

        form.setFieldsValue({
            model_name: selectedModel?.model_name || ''
        });
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();

            if (!editId && !iconFile) {
                message.error('Please select an icon image');
                return;
            }

            setLoading(true);

            let response;

            if (editId) {
                response = await updateSpecification(
                    editId,
                    values,
                    iconFile
                );
            } else {
                response = await addSpecification(values, iconFile);
            }

            if (response.result === '1') {
                message.success(response.message);

                setModalOpen(false);
                form.resetFields();
                setIconFile(null);
                setIconFileList([]);
                setEditId(null);

                fetchSpecifications(page, appliedSearch);
            } else {
                message.error(response.error || 'Something went wrong');
            }
        } catch (error) {
            if (error.errorFields) return;

            message.error(
                error.response?.data?.error || 'Unable to save specification'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            setLoading(true);

            const response = await deleteSpecification(id);

            if (response.result === '1') {
                message.success(response.message);

                const nextPage =
                    specifications.length === 1 && page > 1
                        ? page - 1
                        : page;

                setPage(nextPage);

                if (nextPage === page) {
                    fetchSpecifications(nextPage, appliedSearch);
                }
            } else {
                message.error(response.error || 'Delete failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Unable to delete specification'
            );
        } finally {
            setLoading(false);
        }
    };

    const openCSVModal = () => {
        setCsvFileList([]);
        setCsvModalOpen(true);
    };

    const handleCSVUpload = async () => {
        const file = csvFileList[0]?.originFileObj;

        if (!file) {
            message.error('Please select a CSV file');
            return;
        }

        try {
            setLoading(true);

            const response = await uploadSpecificationCSV(file);

            if (response.result === '1') {
                message.success(response.message);

                setCsvFileList([]);
                setCsvModalOpen(false);
                setPage(1);

                fetchSpecifications(1, appliedSearch);
            } else {
                message.error(response.error || 'CSV upload failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Unable to upload CSV'
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredBodyTypes = bodyTypes.filter(
        (item) =>
            Number(item.brand_id) === Number(selectedBrandId)
    );

    const filteredModels = models.filter(
        (item) =>
            Number(item.brand_id) === Number(selectedBrandId) &&
            Number(item.body_type_id) === Number(selectedBodyTypeId)
    );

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
            title: 'Fields',
            dataIndex: 'fileds',
            key: 'fileds'
        },
        {
            title: 'Sub Fields',
            dataIndex: 'sub_fileds',
            key: 'sub_fileds'
        },
        {
            title: 'Values',
            dataIndex: 'values',
            key: 'values'
        },
        {
            title: 'Icon',
            dataIndex: 'icons',
            key: 'icons',
            render: (image) =>
                image ? (
                    <Image
                        src={getImageUrl(image)}
                        alt="Specification icon"
                        width={45}
                        height={45}
                        className="rounded object-cover"
                    />
                ) : '-'
        },
        {
            title: 'Actions',
            key: 'actions',
            width: 130,
            render: (_, record) => (
                <Space>
                    <Button
                        type="primary"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(record)}
                    />

                    <Popconfirm
                        title="Delete Specification"
                        description="Are you sure you want to delete this specification?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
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
        <div className="p-4 md:p-6">
            <Card className="shadow-sm">
                <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800">
                            Specification Management
                        </h2>

                        <p className="text-sm text-gray-500">
                            Manage car specifications
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            placeholder="Search specification"
                            prefix={<SearchOutlined />}
                            value={searchText}
                            onChange={(event) =>
                                setSearchText(event.target.value)
                            }
                            onPressEnter={handleSearch}
                            allowClear
                            className="w-full sm:w-52"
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

                        <Button
                            icon={<UploadOutlined />}
                            onClick={openCSVModal}
                        >
                            CSV Upload
                        </Button>

                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={openAddModal}
                        >
                            Add Specification
                        </Button>
                    </div>
                </div>

                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={specifications}
                    loading={loading}
                    pagination={{
                        current: page,
                        pageSize: 10,
                        total: totalRecords,
                        showSizeChanger: false,
                        onChange: (currentPage) => setPage(currentPage)
                    }}
                    scroll={{ x: 1200 }}
                />
            </Card>

            <Modal
                title={editId ? 'Edit Specification' : 'Add Specification'}
                open={modalOpen}
                onCancel={() => {
                    setModalOpen(false);
                    form.resetFields();
                    setIconFile(null);
                    setIconFileList([]);
                    setEditId(null);
                }}
                onOk={handleSubmit}
                confirmLoading={loading}
                okText={editId ? 'Update' : 'Save'}
                width={750}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    className="mt-4"
                >
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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
                                    value: item.id ?? item.brand_id,
                                    label: item.brand_name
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
                                showSearch
                                optionFilterProp="label"
                                disabled={!selectedBrandId}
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
                                showSearch
                                optionFilterProp="label"
                                disabled={!selectedBodyTypeId}
                                onChange={handleModelChange}
                                options={filteredModels.map((item) => ({
                                    value: item.id,
                                    label: item.model_name
                                }))}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Fields"
                            name="fileds"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter fields'
                                }
                            ]}
                        >
                            <Input placeholder="Enter fields" />
                        </Form.Item>

                        <Form.Item
                            label="Sub Fields"
                            name="sub_fileds"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter sub fields'
                                }
                            ]}
                        >
                            <Input placeholder="Enter sub fields" />
                        </Form.Item>

                        <Form.Item
                            label="Values"
                            name="values"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter values'
                                }
                            ]}
                        >
                            <Input.TextArea
                                rows={3}
                                placeholder="Enter specification values"
                            />
                        </Form.Item>

                        <Form.Item label="Icon Image">
                            <Upload
                                accept="image/*"
                                maxCount={1}
                                listType="picture"
                                fileList={iconFileList}
                                beforeUpload={() => false}
                                onChange={({ fileList }) => {
                                    const latestFile = fileList.slice(-1);

                                    setIconFileList(latestFile);
                                    setIconFile(
                                        latestFile[0]?.originFileObj || null
                                    );
                                }}
                                onRemove={() => {
                                    setIconFile(null);
                                    setIconFileList([]);
                                }}
                            >
                                <Button icon={<UploadOutlined />}>
                                    Select Icon
                                </Button>
                            </Upload>

                            {editId && (
                                <p className="mt-2 text-xs text-gray-500">
                                    New image select pannina existing icon
                                    replace aagum. Select pannalana old icon
                                    maintain aagum.
                                </p>
                            )}
                        </Form.Item>
                    </div>
                </Form>
            </Modal>

            <Modal
                title="Specification CSV Bulk Upload"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFileList([]);
                }}
                onOk={handleCSVUpload}
                confirmLoading={loading}
                okText="Upload"
                cancelText="Cancel"
                destroyOnHidden
            >
                <div className="py-4">
                    <p className="mb-3 text-sm text-gray-600">
                        Select your Specification CSV file.
                    </p>

                    <Upload
                        accept=".csv"
                        maxCount={1}
                        fileList={csvFileList}
                        beforeUpload={() => false}
                        onChange={({ fileList }) =>
                            setCsvFileList(fileList.slice(-1))
                        }
                        onRemove={() => setCsvFileList([])}
                    >
                        <Button icon={<UploadOutlined />}>
                            Choose CSV File
                        </Button>
                    </Upload>

                    <p className="mt-4 text-xs text-gray-500">
                        Required headers:
                        brand_name, body_type_name, model_name,
                        fileds, sub_fileds, values
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default Specifications;
