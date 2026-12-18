
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import {
    Avatar,
    Dropdown,
    Drawer,
    Button,
    message
} from 'antd';

import {
    MenuFoldOutlined,
    MenuOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
    DownOutlined
} from '@ant-design/icons';

import Sidebar from './Sidebar';

const Header = ({ collapsed, setCollapsed }) => {

    const navigate = useNavigate();
    const location = useLocation();

    const [drawerOpen, setDrawerOpen] = useState(false);

    const titles = {
        '/dashboard': 'Dashboard',
        '/users': 'Users',
        '/brands': 'Car Brands',
        '/body-types': 'Body Types',
        '/models': 'Car Models',
        '/variants': 'Car Variants',
        '/overview': 'Car Overview',
        '/specifications': 'Specifications',
        '/interior-exterior': 'Interior & Exterior',
        '/brochures': 'Car Brochures',
        '/up-coming-car': 'Upcoming Car',
        '/360-scrap': '360° Scrap',
        '/360-images': '360° Images',
        '/reviews': 'Reviews',
        '/reels': 'Reels',
        '/model-images': 'Model Images',
        '/car-videos': 'Car Videos',
        '/justify-users' : 'Justify Users',
        '/justify-post' : 'Justify Post',
        '/settings': 'Settings'
    };

    const handleLogout = () => {
        localStorage.removeItem('car_review_token');
        message.success('Logged out successfully');
        navigate('/login', { replace: true });
    };

    const profileItems = [
        {
            key: 'profile',
            label: 'Admin Profile',
            icon: <UserOutlined />,
            onClick: () => message.info('Profile page coming soon')
        },
        {
            key: 'settings',
            label: 'Settings',
            icon: <SettingOutlined />,
            onClick: () => navigate('/settings')
        },
        {
            type: 'divider'
        },
        {
            key: 'logout',
            label: 'Logout',
            icon: <LogoutOutlined />,
            danger: true,
            onClick: handleLogout
        }
    ];

    return (
        <>
            <header className="sticky top-0 z-30 w-full h-[72px] min-h-[72px] bg-white border-b border-slate-200">

                <div className="w-full h-full flex items-center justify-between px-4 sm:px-5 lg:px-6 gap-3">

                    <div className="flex items-center gap-3 min-w-0">

                        <Button
                            type="text"
                            icon={<MenuFoldOutlined className="text-lg" />}
                            onClick={() => setCollapsed(!collapsed)}
                            className="hidden lg:flex !w-10 !h-10 !items-center !justify-center !shrink-0"
                        />

                        <Button
                            type="text"
                            icon={<MenuOutlined className="text-lg" />}
                            onClick={() => setDrawerOpen(true)}
                            className="flex lg:!hidden !w-10 !h-10 !items-center !justify-center !shrink-0"
                        />

                        <div className="min-w-0">
                            <h2 className="text-lg md:text-xl font-bold text-slate-800 truncate">
                                {titles[location.pathname] || 'Car Review Admin'}
                            </h2>

                            <p className="hidden sm:block text-xs text-slate-400 mt-1 truncate">
                                Welcome to Car Review Admin Panel
                            </p>
                        </div>

                    </div>

                    <div className="flex items-center shrink-0">

                        <Dropdown
                            menu={{ items: profileItems }}
                            trigger={['click']}
                            placement="bottomRight"
                        >
                            <div className="flex items-center gap-2 sm:gap-3 cursor-pointer rounded-xl px-2 sm:px-3 py-2 hover:bg-slate-50 transition-colors">

                                <Avatar
                                    size={38}
                                    icon={<UserOutlined />}
                                    className="!bg-blue-600 shrink-0"
                                />

                                <div className="hidden sm:block text-left">
                                    <p className="text-sm font-semibold text-slate-700 leading-5">
                                        Admin
                                    </p>

                                    <p className="text-xs text-slate-400 leading-4">
                                        Super Admin
                                    </p>
                                </div>

                                <DownOutlined className="hidden sm:block text-xs text-slate-400 ml-1" />

                            </div>
                        </Dropdown>

                    </div>

                </div>

            </header>

            <Drawer
                placement="left"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                width={260}
                closable={false}
                styles={{
                    body: {
                        padding: 0,
                        background: '#101C3A'
                    },
                    header: {
                        display: 'none'
                    }
                }}
            >
                <Sidebar
                    collapsed={false}
                    onClose={() => setDrawerOpen(false)}
                />
            </Drawer>
        </>
    );
};

export default Header;
