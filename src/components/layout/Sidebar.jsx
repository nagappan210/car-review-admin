
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu } from 'antd';

import {
    DashboardOutlined,
    UserOutlined,
    CarOutlined,
    AppstoreOutlined,
    FileTextOutlined,
    VideoCameraOutlined,
    PictureOutlined,
    SettingOutlined,
    StarOutlined,
    BgColorsOutlined,
    FileImageOutlined,
    PlayCircleOutlined,
    ShopOutlined,
    RightOutlined
} from '@ant-design/icons';

const Sidebar = ({ collapsed = false, onClose }) => {

    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [

        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard'
        },

        {
            key: 'user-management',
            icon: <UserOutlined />,
            label: 'User Management',
            children: [
                {
                    key: '/users',
                    label: 'Users'
                },
                {
                    key: '/justify-users',
                    label: 'Justify Users'
                },
                {
                    key: '/justify-post',
                    label: 'Justify Posts'
                }
            ]
        },

        {
            key: 'car-management',
            icon: <CarOutlined />,
            label: 'Car Management',
            children: [
                {
                    key: '/brands',
                    label: 'Brands'
                },
                {
                    key: '/body-types',
                    label: 'Body Types'
                },
                {
                    key: '/models',
                    label: 'Car Models'
                },
                {
                    key: '/variants',
                    label: 'Car Variants'
                }
            ]
        },

        {
            key: 'content-management',
            icon: <AppstoreOutlined />,
            label: 'Content Management',
            children: [
                {
                    key: '/overview',
                    label: 'Overview'
                },
                {
                    key: '/specifications',
                    label: 'Specifications'
                },
                {
                    key: '/interior-exterior',
                    label: 'Interior & Exterior'
                },
                {
                    key: '/brochures',
                    label: 'Brochures'
                },

                {
                    key: '/up-coming-car',
                    label: 'Upcoming Car'
                },

                {
                    key: '/360-scrap',
                    label: '360° scrap'
                },

                {
                    key: '/360-images',
                    label: '360° Images'
                }
            ]
        },

        {
            key: '/reviews',
            icon: <StarOutlined />,
            label: 'Reviews'
        },

        {
            key: '/reels',
            icon: <VideoCameraOutlined />,
            label: 'Reels'
        },

        {
            key: '/model-images',
            icon: <PictureOutlined />,
            label: 'Model Images'
        },

        {
            key: '/car-videos',
            icon: <PlayCircleOutlined />,
            label: 'Car Videos'
        },

        {
            key: '/settings',
            icon: <SettingOutlined />,
            label: 'Settings'
        }

    ];

    const getSelectedKey = () => {

        const currentPath = location.pathname;

        for (const item of menuItems) {

            if (item.key === currentPath) {
                return currentPath;
            }

            if (item.children) {

                const child = item.children.find(
                    subItem => subItem.key === currentPath
                );

                if (child) {
                    return child.key;
                }

            }

        }

        return currentPath;

    };

    const getOpenKeys = () => {

        const currentPath = location.pathname;

        return menuItems
            .filter(item =>
                item.children?.some(
                    child => child.key === currentPath
                )
            )
            .map(item => item.key);

    };

    const handleMenuClick = ({ key }) => {

        if (key.startsWith('/')) {

            navigate(key);

            if (onClose) {
                onClose();
            }

        }

    };

    return (

        <div className="h-full w-full flex flex-col bg-[#101C3A]">

            {/* Logo Section */}

            <div className="h-[72px] min-h-[72px] flex items-center justify-center border-b border-white/10 px-4">

                {!collapsed ? (

                    <div className="flex items-center gap-3 w-full">

                        <div className="w-10 h-10 min-w-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
                            <CarOutlined className="text-white text-xl" />
                        </div>

                        <div className="overflow-hidden">

                            <h1 className="text-white text-lg font-bold tracking-wide whitespace-nowrap">
                                Car Review
                            </h1>

                            <p className="text-blue-300 text-[10px] tracking-[3px] whitespace-nowrap">
                                ADMIN PANEL
                            </p>

                        </div>

                    </div>

                ) : (

                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                        <CarOutlined className="text-white text-xl" />
                    </div>

                )}

            </div>

            {/* Menu Section */}

            <div className="flex-1 overflow-y-auto overflow-x-hidden py-5 sidebar-menu">

                {!collapsed && (
                    <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-[2px] px-6 mb-3">
                        Main Menu
                    </p>
                )}

                <Menu
                    mode="inline"
                    theme="dark"
                    inlineCollapsed={collapsed}
                    selectedKeys={[getSelectedKey()]}
                    defaultOpenKeys={getOpenKeys()}
                    items={menuItems}
                    onClick={handleMenuClick}
                    className="!bg-transparent !border-none"
                    expandIcon={
                        <RightOutlined className="text-[10px]" />
                    }
                />

            </div>

            {/* Bottom Section */}

            <div className="border-t border-white/10 p-4">

                {!collapsed ? (

                    <div className="flex items-center gap-3 bg-white/5 rounded-xl p-3">

                        <div className="w-9 h-9 min-w-9 rounded-lg bg-blue-600/20 flex items-center justify-center">
                            <ShopOutlined className="text-blue-400 text-lg" />
                        </div>

                        <div className="overflow-hidden">

                            <p className="text-white text-xs font-semibold">
                                Car Review Admin
                            </p>

                            <p className="text-slate-400 text-[10px] mt-1">
                                Management Portal
                            </p>

                        </div>

                    </div>

                ) : (

                    <div className="flex justify-center">
                        <ShopOutlined className="text-blue-400 text-xl" />
                    </div>

                )}

                {!collapsed && (
                    <p className="text-center text-slate-500 text-[10px] mt-4">
                        © 2026 Car Review v1.0
                    </p>
                )}

            </div>

        </div>

    );

};

export default Sidebar;
