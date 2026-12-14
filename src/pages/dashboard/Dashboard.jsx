
import {
    UserOutlined,
    StarOutlined,
    CarOutlined,
    VideoCameraOutlined
} from '@ant-design/icons';

import { Card } from 'antd';

const Dashboard = () => {

    const stats = [
        {
            title: 'Total Users',
            count: '1,250',
            icon: <UserOutlined />,
            color: 'bg-blue-100 text-blue-600',
        },
        {
            title: 'Total Reviews',
            count: '850',
            icon: <StarOutlined />,
            color: 'bg-orange-100 text-orange-600',
        },
        {
            title: 'Total Cars',
            count: '120',
            icon: <CarOutlined />,
            color: 'bg-green-100 text-green-600',
        },
        {
            title: 'Total Reels',
            count: '340',
            icon: <VideoCameraOutlined />,
            color: 'bg-purple-100 text-purple-600',
        },
    ];

    return (
        <div className="p-6">

            <div className="mb-7">
                <h1 className="text-2xl font-bold text-gray-900">
                    Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                    Welcome to Car Review Admin Panel
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                {stats.map((item, index) => (
                    <Card key={index} className="!rounded-xl shadow-sm">

                        <div className="flex items-center justify-between">

                            <div>
                                <p className="text-gray-500 text-sm">
                                    {item.title}
                                </p>

                                <h2 className="text-3xl font-bold text-gray-900 mt-3">
                                    {item.count}
                                </h2>
                            </div>

                            <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${item.color}`}>
                                {item.icon}
                            </div>

                        </div>

                    </Card>
                ))}

            </div>

        </div>
    );
};

export default Dashboard;
