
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
import Users from '../pages/users/Users';
import Brands from '../pages/brands/Brands';
import BodyTypes from '../pages/body-types/BodyTypes';
import Models from '../pages/models/Models';
import Variants from '../pages/variants/Variants';
import Overviews from '../pages/overviews/Overviews';
import Specifications from '../pages/specifications/Specifications';
import InteriorAndExteriors from '../pages/interiorAndExteriors/InteriorAndExteriors';
import CarBrochures from '../pages/carBrochures/CarBrochures';
import UpcomingCars from '../pages/upcomingCars/UpcomingCars';
import ScrapeSwift360 from '../pages/scrapeSwift360/ScrapeSwift360';
import ScrapModelImages from '../pages/scrapModelImages/ScrapModelImages';
import ModelImages from '../pages/modelImages/ModelImages';
import CarVideos from '../pages/carVideos/CarVideos';
import UserReels from '../pages/userReels/UserReels';
import JustifyUsers from '../pages/justifyUsers/JustifyUsers';
import BannedPosts from '../pages/justifyPost/JustifyPosts';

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

                        <Route
                            path="/users"
                            element={<Users />}
                        />

                        <Route
                            path="/brands"
                            element={<Brands />}
                        />

                        <Route
                            path="/body-types"
                            element={<BodyTypes />}
                        />

                        <Route 
                            path='/models'
                            element={<Models />}/>

                        <Route 
                            path="/variants" 
                            element={<Variants />} />

                        <Route 
                            path="/overview" 
                            element={<Overviews />} />
                        
                        <Route
                            path='/specifications'
                            element={<Specifications/>}/>

                        <Route
                            path="/interior-exterior"
                            element={<InteriorAndExteriors />}
                        />

                        <Route
                            path="/brochures"
                            element={<CarBrochures />}
                        />

                        <Route
                            path="/up-coming-car"
                            element={<UpcomingCars />}
                        />

                        <Route
                            path="/360-scrap"
                            element={<ScrapeSwift360/>}
                        />

                        <Route
                            path="/360-images"
                            element={<ScrapModelImages />}
                        />

                        <Route
                            path="/model-images"
                            element={<ModelImages />}
                        />

                        <Route
                            path="/car-videos"
                            element={<CarVideos />}
                        />

                        <Route
                            path="/reels"
                            element={<UserReels />}
                        />
                        
                        <Route 
                            path="/justify-users" 
                            element={<JustifyUsers />} 
                        />

                        <Route 
                            path="/justify-post" 
                            element={<BannedPosts />} 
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
