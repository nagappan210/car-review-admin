
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Header from './Header';

const AdminLayout = () => {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="min-h-screen bg-slate-100">

            <aside
                className={`hidden lg:block fixed top-0 left-0 h-screen z-40 transition-all duration-300 ${
                    collapsed ? 'w-[80px]' : 'w-[260px]'
                }`}
            >
                <Sidebar collapsed={collapsed} />
            </aside>

            <div
                className={`min-h-screen flex flex-col transition-all duration-300 ${
                    collapsed ? 'lg:ml-[80px]' : 'lg:ml-[260px]'
                }`}
            >
                <Header
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                />

                <main className="flex-1 p-4 md:p-6">
                    <Outlet />
                </main>

                <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center">
                    <p className="text-xs text-slate-400">
                        © 2026 Car Review Admin Panel. All rights reserved.
                    </p>
                </footer>

            </div>

        </div>
    );
};

export default AdminLayout;
