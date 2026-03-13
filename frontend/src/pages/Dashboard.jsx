import { useContext } from 'react';
import AuthContext from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import UserDashboard from './user/UserDashboard';
import { Navigate } from 'react-router-dom';

const Dashboard = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div className="p-4">Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    return user.role === 'admin' ? <AdminDashboard /> : <UserDashboard />;
};

export default Dashboard;
