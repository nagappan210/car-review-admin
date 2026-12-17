
import { useEffect, useState } from 'react';
import {
    Card,
    Form,
    Input,
    Select,
    Button,
    message,
    Spin,
    Image,
    Alert
} from 'antd';

import { getModels } from '../../services/modelService';
import { scrapeSwift360 } from '../../services/scrapeSwift360Service';

const ScrapeSwift360 = () => {
    const [form] = Form.useForm();

    const [models, setModels] = useState([]);
    const [loadingModels, setLoadingModels] = useState(false);
    const [scraping, setScraping] = useState(false);
    const [result, setResult] = useState(null);

    const fetchModels = async () => {
        try {
            setLoadingModels(true);

            const response = await getModels({
                page: 1,
                limit: 100
            });

            const list = Array.isArray(response?.data)
                ? response.data
                : Array.isArray(response?.data?.data)
                    ? response.data.data
                    : [];

            setModels(list);
        } catch (error) {
            message.error('Unable to fetch models');
        } finally {
            setLoadingModels(false);
        }
    };

    useEffect(() => {
        fetchModels();
    }, []);

    const handleSubmit = async (values) => {
        try {
            setScraping(true);
            setResult(null);

            const response = await scrapeSwift360(values);

            if (response.success) {
                setResult(response);
                message.success(response.message);
                form.resetFields(['url']);
            } else {
                message.error(response.message || 'Scraping failed');
            }
        } catch (error) {
            message.error(
                error.response?.data?.message || 'Something went wrong'
            );
        } finally {
            setScraping(false);
        }
    };

    return (
        <div className="p-6">
            <Card
                title="Scrape Swift 360"
                className="shadow-sm"
            >
                <div className="max-w-2xl">
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleSubmit}
                    >
                        <Form.Item
                            label="Select Model"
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
                                placeholder="Select model"
                                loading={loadingModels}
                                optionFilterProp="label"
                                options={models.map((item) => ({
                                    value: item.model_id ?? item.id,
                                    label: item.model_name
                                }))}
                            />
                        </Form.Item>

                        <Form.Item
                            label="360 Viewer URL"
                            name="url"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter 360 viewer URL'
                                },
                                {
                                    type: 'url',
                                    message: 'Please enter a valid URL'
                                }
                            ]}
                        >
                            <Input
                                placeholder="https://example.com/360-viewer"
                            />
                        </Form.Item>

                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={scraping}
                            disabled={loadingModels}
                        >
                            Scrape 360 Images
                        </Button>
                    </Form>
                </div>
            </Card>

            {scraping && (
                <div className="mt-6 flex items-center gap-3">
                    <Spin />
                    <span>Processing 360 images. Please wait...</span>
                </div>
            )}

            {result && (
                <Card
                    title="Scraping Result"
                    className="mt-6 shadow-sm"
                >
                    <Alert
                        type="success"
                        showIcon
                        message={result.message}
                    />

                    <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                        <div className="rounded-lg bg-gray-100 p-4">
                            <p className="text-gray-500">Model ID</p>
                            <h2 className="text-xl font-semibold">
                                {result.model_id}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-gray-100 p-4">
                            <p className="text-gray-500">Total Images</p>
                            <h2 className="text-xl font-semibold">
                                {result.total_images}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-gray-100 p-4">
                            <p className="text-gray-500">Failed Images</p>
                            <h2 className="text-xl font-semibold">
                                {result.failed_count}
                            </h2>
                        </div>

                        <div className="rounded-lg bg-gray-100 p-4">
                            <p className="text-gray-500">Folder</p>
                            <p className="font-semibold break-all">
                                {result.folder_name}
                            </p>
                        </div>
                    </div>

                    {result.images?.length > 0 && (
                        <div className="mt-6">
                            <h3 className="mb-4 text-lg font-semibold">
                                Processed Images
                            </h3>

                            <Image.PreviewGroup>
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                                    {result.images.map((item, index) => (
                                        <div
                                            key={index}
                                            className="rounded-lg border p-2"
                                        >
                                            <Image
                                                src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/${item.image}`}
                                                alt={item.image_name}
                                                className="h-32 w-full object-contain"
                                            />
                                            <p className="mt-2 truncate text-xs text-gray-500">
                                                {item.image_name}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </Image.PreviewGroup>
                        </div>
                    )}

                    {result.failed_images?.length > 0 && (
                        <div className="mt-6">
                            <h3 className="mb-3 font-semibold text-red-600">
                                Failed Images
                            </h3>

                            <div className="rounded-lg bg-red-50 p-4">
                                {result.failed_images.map((item, index) => (
                                    <p
                                        key={index}
                                        className="text-sm text-red-600"
                                    >
                                        {item}
                                    </p>
                                ))}
                            </div>
                        </div>
                    )}
                </Card>
            )}
        </div>
    );
};

export default ScrapeSwift360;
