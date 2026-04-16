import { BrowserRouter, Route, Routes } from 'react-router-dom';
import LandingPage from './LandigPage/LandingPage';
import './App.css'
import { AuthProvider } from './context/AuthContext';
import Login from './pages/auth/Login';
import ProtectedRoute from './components/ProtectedRoute';
import Unauthorized from './components/Unauthorized';
import DashboardLayout from './layouts/DashboardLayout';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ProjectInsights from './pages/owner/ProjectsAnalyticts';
import OwnerClients from './pages/owner/OwnerClients';
import HeaderProvider from './context/HeaderContext';
import HiringRequests from './pages/admin/HiringRequests';
import LeaveRequests from './pages/admin/LeaveRequests';
import NegotiateRequests from './pages/admin/NegotiationRequests';
import TerminateRequests from './pages/admin/TerminationRequests';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeamPage from './pages/admin/TeamPage';
import ChefDashboard from './pages/chef/ChefDashboard';
import Requests from './components/Requests';
import UpdateInfo from './components/UpdateInfo';
import ReturnFromLeave from './components/ReturnLeave';
import Payslip from './components/Payslip';
import ChefProjects from './pages/chef/ChefProjects';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import ClientDashboard from './pages/client/ClientDashboard';
import RegisterClient from './pages/client/RegisterClient';
import ClientUpdateProfile from './pages/client/ClientUpdateProfile';
import HiringForm from './components/HiringForm';
import NotFound from './components/NotFound';
import NegotiateProjectForm from './pages/client/NegotiateProjectForm';
import NegotiationDashboard from './pages/client/NegotiationDashboard';

export default function App() {
  return (
    <AuthProvider>
      <HeaderProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterClient />} />
          <Route path="/hiring/:type" element={<HiringForm />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
          <Route path='/client' element={
            <ProtectedRoute role="client">
              <DashboardLayout />
            </ProtectedRoute>
          } 
          >
            <Route index element={<ClientDashboard />} />
            <Route path='update' element={<ClientUpdateProfile />} />
            <Route path='requests-negotiate' element={<NegotiateProjectForm />} />
            <Route path='operations-negotiate' element={<NegotiationDashboard />} />
          </Route>
          <Route path='/employee' element={
            <ProtectedRoute role="employee">
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<EmployeeDashboard />} />
            <Route path="requests" element={<Requests />} />
            <Route path="update-info" element={<UpdateInfo />} />
            <Route path="return-leave" element={<ReturnFromLeave />} />
            <Route path="payslip-history" element={<Payslip />} />
          </Route>
          <Route path="/owner" element={
            <ProtectedRoute role="owner">
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<OwnerDashboard />} /> 
            <Route path="clients" element={<OwnerClients />} />
            <Route path="projects" element={<ProjectInsights />} />
          </Route>
          <Route path='/admin' element={
            <ProtectedRoute role="admin">
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="employees" element={<TeamPage type="employees" />} />
            <Route path="chefs" element={<TeamPage type="chefs" />} />
            <Route path="hire-requests" element={<HiringRequests />} />
            <Route path="leave-requests" element={<LeaveRequests />} />
            <Route path="negotiate-requests" element={<NegotiateRequests />} />
            <Route path="terminate-requests" element={<TerminateRequests />} />
          </Route>
          <Route path='/chef' element={
            <ProtectedRoute role="chef">
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<ChefDashboard />} />
            <Route path="requests" element={<Requests />} />
            <Route path="update-info" element={<UpdateInfo />} />
            <Route path="return-leave" element={<ReturnFromLeave />} />
            <Route path="payslip-history" element={<Payslip />} />
            <Route path="projects" element={<ChefProjects />} />
            {/* <Route path="leave" element={<HiringRequests />} />
            <Route path="leave-requests" element={<LeaveRequests />} />
            <Route path="negotiate-requests" element={<NegotiateRequests />} />
            <Route path="terminate-requests" element={<TerminateRequests />} /> */}
          </Route>
        </Routes>
      </BrowserRouter>
      </HeaderProvider>
    </AuthProvider>
  );
}
