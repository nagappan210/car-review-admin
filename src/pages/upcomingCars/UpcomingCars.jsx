
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';

import {
    Form,
    Input,
    Button,
    Modal,
    Select,
    DatePicker,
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
    DeleteOutlined,
    FileExcelOutlined
} from '@ant-design/icons';

import { getBrands } from '../../services/brandService';

import {
    getUpcomingCars,
    addUpcomingCar,
    updateUpcomingCar,
    deleteUpcomingCar,
    uploadUpcomingCarsCSV
} from '../../services/upcomingCarService';

const getList = (response) => {
    if (Array.isArray(response?.data)) {
        return response.data;
    }

    if (Array.isArray(response?.data?.data)) {
        return response.data.data;
    }

    return [];
};

const UpcomingCars = () => {
    const [form] = Form.useForm();

    const [data, setData] = useState([]);
    const [brands, setBrands] = useState([]);

    const [loading, setLoading] = useState(false);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [csvLoading, setCsvLoading] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [csvModalOpen, setCsvModalOpen] = useState(false);

    const [editId, setEditId] = useState(null);
    const [imageFiles, setImageFiles] = useState([]);
    const [currentImages, setCurrentImages] = useState([]);

    const [csvFile, setCsvFile] = useState([]);

    const [searchText, setSearchText] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const fetchBrands = async () => {
        try {
            const response = await getBrands({
                page: 1,
                limit: 100
            });

            setBrands(getList(response));
        } catch (error) {
            message.error('Brand loading failed');
        }
    };

    const fetchUpcomingCars = async (
        currentPage = page,
        search = appliedSearch
    ) => {
        try {
            setLoading(true);

            const response = await getUpcomingCars({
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
        fetchBrands();
    }, []);

    useEffect(() => {
        fetchUpcomingCars(page, appliedSearch);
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
            fetchUpcomingCars(1, '');
        }
    };

    const openAddModal = () => {
        setEditId(null);
        setImageFiles([]);
        setCurrentImages([]);
        form.resetFields();
        setModalOpen(true);
    };

    const openEditModal = (record) => {
        setEditId(record.id);
        setImageFiles([]);
        setCurrentImages(record.images || []);

        form.setFieldsValue({
            brand_name: record.brand_name,
            model_name: record.model_name,
            upcoming_date: record.upcoming_date
                ? dayjs(record.upcoming_date)
                : null
        });

        setModalOpen(true);
    };

    const handleSubmit = async (values) => {
        try {
            setSubmitLoading(true);

            const formattedValues = {
                brand_name: values.brand_name,
                model_name: values.model_name.trim(),
                upcoming_date: values.upcoming_date
                    ? values.upcoming_date.format('YYYY-MM-DD')
                    : ''
            };

            const images = imageFiles
                .map((file) => file.originFileObj)
                .filter(Boolean);

            let response;

            if (editId) {
                response = await updateUpcomingCar(
                    editId,
                    formattedValues,
                    images
                );
            } else {
                response = await addUpcomingCar(
                    formattedValues,
                    images
                );
            }

            if (response.result === '1') {
                message.success(response.message);

                setModalOpen(false);
                setEditId(null);
                setImageFiles([]);
                setCurrentImages([]);
                form.resetFields();

                fetchUpcomingCars(page, appliedSearch);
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
            const response = await deleteUpcomingCar(id);

            if (response.result === '1') {
                message.success(response.message);
                fetchUpcomingCars(page, appliedSearch);
            } else {
                message.error(response.error || 'Delete failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.error || 'Delete failed'
            );
        }
    };

    const handleCSVUpload = async () => {
        if (!csvFile.length) {
            message.error('Please select CSV file');
            return;
        }

        try {
            setCsvLoading(true);

            const response = await uploadUpcomingCarsCSV(
                csvFile[0].originFileObj
            );

            if (response.result === '1') {
                const insertedCount =
                    response.data?.inserted_count ?? 0;

                const failedCount =
                    response.data?.failed_count ?? 0;

                message.success(
                    `${response.message}. Inserted: ${insertedCount}, Failed: ${failedCount}`
                );

                if (response.data?.errors?.length) {
                    Modal.info({
                        title: 'CSV Upload Errors',
                        width: 650,
                        content: (
                            <div className="mt-3 max-h-80 overflow-y-auto">
                                {response.data.errors.map((error, index) => (
                                    <p key={index} className="mb-2 text-sm text-red-600">
                                        {error}
                                    </p>
                                ))}
                            </div>
                        )
                    });
                }

                setCsvModalOpen(false);
                setCsvFile([]);
                setPage(1);
                setAppliedSearch('');
                setSearchText('');
                fetchUpcomingCars(1, '');
            } else {
                message.error(response.error || 'CSV upload failed');

                if (response.data?.errors?.length) {
                    Modal.info({
                        title: 'CSV Upload Errors',
                        width: 650,
                        content: (
                            <div className="mt-3 max-h-80 overflow-y-auto">
                                {response.data.errors.map((error, index) => (
                                    <p key={index} className="mb-2 text-sm text-red-600">
                                        {error}
                                    </p>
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

    const handleModalCancel = () => {
        setModalOpen(false);
        setEditId(null);
        setImageFiles([]);
        setCurrentImages([]);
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
            title: 'Model',
            dataIndex: 'model_name',
            key: 'model_name'
        },
        {
            title: 'Upcoming Date',
            dataIndex: 'upcoming_date',
            key: 'upcoming_date',
            render: (date) => (
                date
                    ? dayjs(date).format('DD-MM-YYYY')
                    : <Tag color="default">Not Announced</Tag>
            )
        },
        {
            title: 'Images',
            dataIndex: 'images',
            key: 'images',
            render: (images) => (
                <div className="flex flex-wrap gap-2">
                    {Array.isArray(images) && images.length > 0 ? (
                        images.slice(0, 3).map((image, index) => (
                            <Image
                                key={index}
                                src={image}
                                alt="Upcoming car"
                                width={55}
                                height={45}
                                className="rounded object-cover"
                            />
                        ))
                    ) : (
                        <span className="text-gray-400">No Images</span>
                    )}

                    {images?.length > 3 && (
                        <Tag>+{images.length - 3}</Tag>
                    )}
                </div>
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
                        title="Delete this upcoming car?"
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
                        Upcoming Cars
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage upcoming car models and images
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        icon={<FileExcelOutlined />}
                        onClick={() => {
                            setCsvFile([]);
                            setCsvModalOpen(true);
                        }}
                    >
                        CSV Upload
                    </Button>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={openAddModal}
                        className="h-10"
                    >
                        Add Upcoming Car
                    </Button>
                </div>
            </div>

            <div className="mb-5 flex flex-col gap-3 rounded-lg bg-white p-4 shadow-sm md:flex-row">
                <Input
                    placeholder="Search brand or model..."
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
                    scroll={{ x: 1000 }}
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
                title={editId ? 'Edit Upcoming Car' : 'Add Upcoming Car'}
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
                    <Form.Item
                        label="Brand"
                        name="brand_name"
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
                            options={brands.map((item) => ({
                                value: item.brand_name || item.name,
                                label: item.brand_name || item.name
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Model Name"
                        name="model_name"
                        rules={[
                            {
                                required: true,
                                message: 'Please enter model name'
                            }
                        ]}
                    >
                        <Input placeholder="Enter Model Name" />
                    </Form.Item>

                    <Form.Item
                        label="Upcoming Date"
                        name="upcoming_date"
                    >
                        <DatePicker
                            className="w-full"
                            format="DD-MM-YYYY"
                            placeholder="Select Upcoming Date"
                        />
                    </Form.Item>

                    <Form.Item label="Upload Images">
                        <Upload
                            accept="image/*"
                            multiple
                            maxCount={10}
                            fileList={imageFiles}
                            beforeUpload={() => false}
                            onChange={({ fileList }) => {
                                setImageFiles(fileList.slice(0, 10));
                            }}
                            onRemove={(file) => {
                                setImageFiles((previous) =>
                                    previous.filter(
                                        (item) => item.uid !== file.uid
                                    )
                                );
                            }}
                        >
                            {imageFiles.length < 10 && (
                                <Button icon={<UploadOutlined />}>
                                    Choose Images
                                </Button>
                            )}
                        </Upload>

                        <p className="mt-2 text-xs text-gray-500">
                            Maximum 10 images upload pannalam.
                            Edit pannumbodhu select pannura images existing
                            images-oda add aagum.
                        </p>
                    </Form.Item>

                    {currentImages.length > 0 && (
                        <div className="mb-5">
                            <p className="mb-2 text-sm font-medium text-gray-700">
                                Existing Images
                            </p>

                            <div className="flex flex-wrap gap-3">
                                {currentImages.map((image, index) => (
                                    <Image
                                        key={index}
                                        src={image}
                                        alt="Existing upcoming car"
                                        width={90}
                                        height={70}
                                        className="rounded object-cover"
                                    />
                                ))}
                            </div>
                        </div>
                    )}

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

            <Modal
                title="Upcoming Cars CSV Upload"
                open={csvModalOpen}
                onCancel={() => {
                    setCsvModalOpen(false);
                    setCsvFile([]);
                }}
                onOk={handleCSVUpload}
                okText="Upload"
                confirmLoading={csvLoading}
                destroyOnClose
            >
                <div className="py-4">
                    <Upload
                        accept=".csv,text/csv"
                        maxCount={1}
                        fileList={csvFile}
                        beforeUpload={() => false}
                        onChange={({ fileList }) => {
                            setCsvFile(fileList.slice(-1));
                        }}
                        onRemove={() => setCsvFile([])}
                    >
                        {csvFile.length === 0 && (
                            <Button icon={<UploadOutlined />}>
                                Choose CSV File
                            </Button>
                        )}
                    </Upload>

                    <p className="mt-3 text-xs text-gray-500">
                        CSV headers:
                        brand_name, model_name, upcoming_date
                    </p>
                </div>
            </Modal>

        </div>
    );
};

export default UpcomingCars;
