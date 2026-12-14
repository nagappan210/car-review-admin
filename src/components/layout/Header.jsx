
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
    MenuUnfoldOutlined,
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

    const getPageTitle = () => {
        const path = location.pathname;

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
            '/360-images': '360° Images',
            '/reviews': 'Reviews',
            '/reels': 'Reels',
            '/model-images': 'Model Images',
            '/car-videos': 'Car Videos',
            '/settings': 'Settings'
        };

        return titles[path] || 'Car Review Admin';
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
            <header className="h-[72px] bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">

                <div className="flex items-center gap-4">

                    <Button
                        type="text"
                        icon={
                            <MenuFoldOutlined className="text-lg" />
                        }
                        onClick={() => setCollapsed(!collapsed)}
                        className="hidden lg:flex items-center justify-center"
                    />

                    <Button
                        type="text"
                        icon={<MenuOutlined className="text-lg" />}
                        onClick={() => setDrawerOpen(true)}
                        className="flex lg:!hidden items-center justify-center"
                    />

                    <div>
                        <h2 className="text-lg md:text-xl font-bold text-slate-800">
                            {getPageTitle()}
                        </h2>
                        <p className="hidden sm:block text-xs text-slate-400 mt-1">
                            Welcome to Car Review Admin Panel
                        </p>
                    </div>

                </div>

                <div className="flex items-center gap-3">

                    <Dropdown
                        menu={{ items: profileItems }}
                        trigger={['click']}
                        placement="bottomRight"
                    >
                        <div className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 rounded-lg px-2 py-1.5">

                            <Avatar
                                size={38}
                                icon={<UserOutlined />}
                                className="!bg-blue-600"
                            />

                            <div className="hidden sm:block text-left">
                                <p className="text-sm font-semibold text-slate-700">
                                    Admin
                                </p>
                                <p className="text-xs text-slate-400">
                                    Super Admin
                                </p>
                            </div>

                            <DownOutlined className="text-xs text-slate-400 hidden sm:block" />

                        </div>
                    </Dropdown>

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
