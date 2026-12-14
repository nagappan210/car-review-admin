import { useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { adminLogin } from '../../services/authService';

import { MailOutlined, LockOutlined, CarOutlined, EyeInvisibleOutlined, EyeTwoTone, ArrowRightOutlined, SafetyCertificateOutlined, DashboardOutlined, StarFilled} from '@ant-design/icons';

import { Form, Input, Button, Checkbox, message } from 'antd';

const Login = () => {

    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        try {
            await adminLogin(values);

            message.success('Login successful');

            navigate('/dashboard', { replace: true });
        }
        catch (error) {
            message.error(
                error.response?.data?.message ||
                error.message ||
                'Login failed'
            );
        } 
        finally {
            setLoading(false);
        }
    };
    
    return(
        <div className="min-h-screen w-full flex bg-white">
            {/* Left Section */}

            <div className="hidden lg:flex lg:w-[50%] xl:w-[55%] bg-[#101C3A] relative overflow-hidden flex-col justify-between p-12 xl:p-16">
                <div className="absolute w-[500px] h-[500px] rounded-full border border-white/10 -top-40 -right-40"></div>

                <div className="absolute w-[350px] h-[350px] rounded-full border border-white/10 bottom-[-100px] left-[-100px]"></div>

                <div className="absolute w-72 h-72 bg-blue-600/20 blur-[100px] rounded-full top-1/3 right-10"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/40">
                            <CarOutlined className="text-2xl text-white" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-wide">
                                Car Review
                            </h1>

                            <p className="text-blue-300 text-xs tracking-[3px] uppercase">
                                Admin Portal
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 max-w-xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-400/20 mb-8">
                        <StarFilled className="text-yellow-400" />

                        <span className="text-blue-200 text-sm">
                            Complete Management Platform
                        </span>
                    </div>

                    <h2 className="text-5xl xl:text-6xl font-bold text-white leading-[1.2]">
                        Drive Your
                        <span className="text-blue-400"> Business </span>
                        Forward.
                    </h2>

                    <p className="text-blue-200/70 text-lg mt-7 leading-8">
                        Manage car brands, models, reviews, users
                        and automotive content from one powerful
                        admin dashboard.
                    </p>

                    <div className="grid grid-cols-2 gap-4 mt-12">
                        <div className="bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
                            <DashboardOutlined className="text-2xl text-blue-400" />

                            <h3 className="text-white font-semibold mt-3">
                                Smart Dashboard
                            </h3>

                            <p className="text-blue-200/60 text-sm mt-1">
                                Manage everything in one place.
                            </p>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
                            <SafetyCertificateOutlined className="text-2xl text-blue-400" />

                            <h3 className="text-white font-semibold mt-3">
                                Secure Access
                            </h3>

                            <p className="text-blue-200/60 text-sm mt-1">
                                Protected admin management.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 flex justify-between items-center text-blue-300/50 text-sm">
                    <p>
                        © 2026 Car Review. All rights reserved.
                    </p>
                </div>
            </div>

            {/* Right Section */}

            <div className="w-full lg:w-[50%] xl:w-[45%] min-h-screen flex items-center justify-center px-6 py-12 sm:px-12">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}

                    <div className="flex lg:hidden items-center gap-3 mb-12">
                        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
                            <CarOutlined className="text-2xl text-white" />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold text-gray-900">
                                Car Review
                            </h1>

                            <p className="text-gray-500 text-xs">
                                Admin Portal
                            </p>
                        </div>
                    </div>

                    {/* Heading */}

                    <div className="mb-10">
                        <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider mb-3">
                            Welcome Back
                        </p>

                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            Admin Login
                        </h2>

                        <p className="text-gray-500 mt-3 leading-6">
                            Enter your credentials to access your
                            Car Review admin dashboard.
                        </p>

                    </div>

                    {/* Login Form */}

                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={onFinish}
                        autoComplete="off"
                        requiredMark={false}
                    >
                        <Form.Item
                            label={
                                <span className="font-semibold text-gray-700">
                                    Email Address
                                </span>
                            }
                            name="email"

                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter your email address'
                                },
                                {
                                    type: 'email',
                                    message: 'Please enter a valid email address'
                                }
                            ]}
                        >

                            <Input
                                size="large"
                                prefix={
                                    <MailOutlined className="text-gray-400 mr-1" />
                                }
                                placeholder="admin@carreview.com"
                                className="!h-12"
                            />

                        </Form.Item>

                        <Form.Item
                            label={
                                <span className="font-semibold text-gray-700">
                                    Password
                                </span>
                            }
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please enter your password'
                                },
                                {
                                    min: 6,
                                    message: 'Password must be at least 6 characters'
                                }
                            ]}
                        >

                            <Input.Password
                                size="large"
                                prefix={
                                    <LockOutlined className="text-gray-400 mr-1" />
                                }
                                placeholder="Enter your password"
                                className="!h-12"
                                iconRender={(visible) =>
                                    visible
                                        ? <EyeTwoTone />
                                        : <EyeInvisibleOutlined />
                                }
                            />

                        </Form.Item>

                        <div className="flex justify-between items-center mb-7">

                            <Form.Item
                                name="remember"
                                valuePropName="checked"
                                className="!mb-0"
                            >
                                <Checkbox className="text-gray-600">
                                    Remember me
                                </Checkbox>
                            </Form.Item>

                            <button
                                type="button"
                                onClick={() => message.info('Forgot password feature coming soon')}
                                className="text-blue-600 font-semibold text-sm hover:text-blue-800"
                            >
                                Forgot Password?
                            </button>

                        </div>

                        <Form.Item className="!mb-5">

                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={loading}
                                block
                                size="large"
                                className="!h-12 !rounded-lg !font-semibold !text-base"
                            >
                                <span className="flex items-center justify-center gap-2">
                                    Sign In
                                    <ArrowRightOutlined />
                                </span>
                            </Button>

                        </Form.Item>

                    </Form>

                    {/* Footer */}

                    <div className="border-t border-gray-100 pt-6 mt-8">
                        <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
                            <SafetyCertificateOutlined />

                            <span>
                                Secure Admin Authentication
                            </span>
                        </div>

                        <p className="text-center text-gray-400 text-xs mt-5">
                            © 2026 Car Review. All rights reserved.
                        </p>
                    </div>
                </div>

            </div>

        </div>
    )
};

export default Login;