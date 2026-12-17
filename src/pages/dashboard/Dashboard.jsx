
import { useCallback, useEffect, useState } from 'react';
import { Card, Spin, Button, message, Empty } from 'antd';

import {
    UserOutlined,
    VideoCameraOutlined,
    CarOutlined,
    AppstoreOutlined,
    TagsOutlined,
    ReloadOutlined,
    DashboardOutlined,
    ArrowUpOutlined
} from '@ant-design/icons';

import api from '../../services/api';

const Dashboard = () => {

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    const [dashboard, setDashboard] = useState({
        users: 0,
        reels: 0,
        car_brands: 0,
        car_models: 0,
        car_varients: 0
    });

    const fetchDashboardData = useCallback(async (refresh = false) => {
        try {
            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            const response = await api.get('/admin/dashboard_data');

            if (
                response.data.result === "1" &&
                response.data.error === false
            ) {
                setDashboard(response.data.data || {});
                setLastUpdated(new Date());

                if (refresh) {
                    message.success('Dashboard refreshed successfully');
                }
            } else {
                message.error(
                    response.data.message || 'Unable to fetch dashboard data'
                );
            }

        } catch (error) {
            message.error(
                error.response?.data?.message ||
                'Dashboard data fetching failed'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const dashboardCards = [
        {
            title: 'Total Users',
            value: dashboard.users,
            icon: <UserOutlined />,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            gradient: 'from-blue-500 to-blue-700',
            description: 'Registered users'
        },
        {
            title: 'Total Reels',
            value: dashboard.reels,
            icon: <VideoCameraOutlined />,
            color: 'text-purple-600',
            bg: 'bg-purple-50',
            gradient: 'from-purple-500 to-purple-700',
            description: 'Uploaded reels'
        },
        {
            title: 'Car Brands',
            value: dashboard.car_brands,
            icon: <CarOutlined />,
            color: 'text-cyan-600',
            bg: 'bg-cyan-50',
            gradient: 'from-cyan-500 to-cyan-700',
            description: 'Available brands'
        },
        {
            title: 'Car Models',
            value: dashboard.car_models,
            icon: <AppstoreOutlined />,
            color: 'text-green-600',
            bg: 'bg-green-50',
            gradient: 'from-green-500 to-green-700',
            description: 'Available models'
        },
        {
            title: 'Car Variants',
            value: dashboard.car_varients,
            icon: <TagsOutlined />,
            color: 'text-orange-600',
            bg: 'bg-orange-50',
            gradient: 'from-orange-500 to-orange-700',
            description: 'Available variants'
        }
    ];

    const totalCars =
        Number(dashboard.car_models || 0) +
        Number(dashboard.car_varients || 0);

    return (
        <div className="w-full max-w-full space-y-6">

            {/* Dashboard Header */}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <DashboardOutlined className="text-blue-600 text-lg" />

                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                            Admin Dashboard
                        </span>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                        Dashboard Overview
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Monitor your Car Review platform performance and statistics.
                    </p>
                </div>

                <div className="flex items-center gap-3">

                    <div className="hidden sm:block text-right">
                        <p className="text-xs text-slate-400">
                            Last Updated
                        </p>

                        <p className="text-sm font-medium text-slate-600 mt-1">
                            {lastUpdated
                                ? lastUpdated.toLocaleTimeString('en-IN')
                                : 'Loading...'}
                        </p>
                    </div>

                    {/* <Button
                        type="primary"
                        icon={<ReloadOutlined />}
                        loading={refreshing}
                        onClick={() => fetchDashboardData(true)}
                        className="!h-10 !rounded-lg"
                    >
                        Refresh
                    </Button> */}

                    <Button
                        type='primary'
                        icon={<ReloadOutlined />}
                        loading={refreshing}
                        onClick={() => fetchDashboardData(true)}
                        className="!h-10 !rounded-lg"
                        >
                            Refresh
                    </Button>

                </div>

            </div>

            {/* Dashboard Statistics */}

            {loading ? (

                <div className="flex justify-center items-center min-h-[300px]">
                    <Spin size="large" tip="Loading dashboard..." />
                </div>

            ) : (

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 w-full">

                    {dashboardCards.map((item, index) => (

                        <Card
                            key={index}
                            className="!rounded-2xl !border-0 !shadow-sm hover:!shadow-lg hover:-translate-y-1 transition-all duration-300"
                            styles={{
                                body: {
                                    padding: '24px'
                                }
                            }}
                        >

                            <div className="flex items-start justify-between">

                                <div className="min-w-0">

                                    <p className="text-sm font-medium text-slate-500">
                                        {item.title}
                                    </p>

                                    <h2 className="text-3xl font-bold text-slate-800 mt-3">
                                        {Number(item.value || 0).toLocaleString('en-IN')}
                                    </h2>

                                    <p className="text-xs text-slate-400 mt-3">
                                        {item.description}
                                    </p>

                                </div>

                                <div className={`w-14 h-14 shrink-0 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center text-2xl`}>
                                    {item.icon}
                                </div>

                            </div>

                            <div className={`h-1 w-full rounded-full bg-gradient-to-r ${item.gradient} mt-5`} />

                        </Card>

                    ))}

                </div>

            )}

            {/* Platform Summary */}

            {!loading && (

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

                    <Card
                        className="xl:col-span-2 !rounded-2xl !border-0 !shadow-sm"
                        styles={{
                            body: {
                                padding: '24px'
                            }
                        }}
                    >

                        <div className="flex items-center justify-between mb-6">

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Platform Summary
                                </h2>

                                <p className="text-sm text-slate-400 mt-1">
                                    Current Car Review platform statistics
                                </p>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                                <DashboardOutlined />
                            </div>

                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">

                            <div className="bg-slate-50 rounded-xl p-4">
                                <p className="text-xs text-slate-500">
                                    Total Users
                                </p>

                                <h3 className="text-xl font-bold text-slate-800 mt-2">
                                    {Number(dashboard.users || 0).toLocaleString('en-IN')}
                                </h3>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-4">
                                <p className="text-xs text-slate-500">
                                    Total Reels
                                </p>

                                <h3 className="text-xl font-bold text-slate-800 mt-2">
                                    {Number(dashboard.reels || 0).toLocaleString('en-IN')}
                                </h3>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-4">
                                <p className="text-xs text-slate-500">
                                    Total Cars
                                </p>

                                <h3 className="text-xl font-bold text-slate-800 mt-2">
                                    {totalCars.toLocaleString('en-IN')}
                                </h3>
                            </div>

                        </div>

                    </Card>

                    <Card
                        className="!rounded-2xl !border-0 !shadow-sm"
                        styles={{
                            body: {
                                padding: '24px'
                            }
                        }}
                    >

                        <h2 className="text-lg font-bold text-slate-800">
                            Quick Information
                        </h2>

                        <p className="text-sm text-slate-400 mt-1 mb-5">
                            Management portal overview
                        </p>

                        <div className="space-y-5">

                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                                    <ArrowUpOutlined />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Dashboard Active
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        Statistics overview
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                    <CarOutlined />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Car Management
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        Brands, models and variants
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                                    <VideoCameraOutlined />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Content Management
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        Reels and reviews
                                    </p>
                                </div>
                            </div>

                        </div>

                    </Card>

                </div>

            )}

        </div>
    );
};

export default Dashboard;
