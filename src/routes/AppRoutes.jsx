
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import Login from '../pages/auth/Login';
import Dashboard from '../pages/dashboard/Dashboard';

import ProtectedRoute from './ProtectedRoute';
import AdminLayout from '../components/layout/AdminLayout';

const AppRoutes = () => {

    const token = localStorage.getItem('car_review_token');

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/login"
                    element={
                        token
                            ? <Navigate to="/dashboard" replace />
                            : <Login />
                    }
                />

                <Route element={<ProtectedRoute />}>

                    <Route element={<AdminLayout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                    </Route>

                </Route>

                <Route
                    path="/"
                    element={
                        <Navigate
                            to={token ? '/dashboard' : '/login'}
                            replace
                        />
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
};

export default AppRoutes;
