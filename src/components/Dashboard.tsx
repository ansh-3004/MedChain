import React, { useState, useEffect } from 'react';
import { 
  LogOut, Package, QrCode, Send, Eye, Truck, History, 
  Plus, ScanLine, AlertTriangle, FileText, Users, CheckCircle,
  Menu, X, Home, Activity, TrendingUp
} from 'lucide-react';
import { dataManager } from '../services/DataManager';
import { Organization } from '../types';
import Tables from './Tables';
import Forms from './Forms';
import TrendAnalysisComponent from './TrendAnalysis';

interface DashboardProps {
  organization: Organization;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ organization, onLogout }) => {
  const [activeTab, setActiveTab] = useState('');
  const [notification, setNotification] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(''), 4000);
  };

  const refresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  useEffect(() => {
    if (organization.role === 'manufacturer') {
      setActiveTab('add-medicine');
    } else if (organization.role === 'wholesaler') {
      setActiveTab('scan-verify');
    } else {
      setActiveTab('hospital-scan-verify');
    }
  }, [organization.role]);

  const getTabsForRole = () => {
    if (organization.role === 'manufacturer') {
      return [
        { id: 'add-medicine', label: 'Add Medicine', icon: Plus, color: 'from-blue-500 to-cyan-500' },
        { id: 'current-stock', label: 'Current Stock', icon: Package, color: 'from-green-500 to-emerald-500' },
        { id: 'view-requests', label: 'View Requests', icon: Eye, color: 'from-orange-500 to-red-500' },
        { id: 'shipment-tracking', label: 'Shipment Tracking', icon: Truck, color: 'from-indigo-500 to-purple-500' },
        { id: 'transaction-history', label: 'Transaction History', icon: History, color: 'from-gray-500 to-gray-600' },
        { id: 'view-trends', label: 'View Trends', icon: TrendingUp, color: 'from-purple-500 to-pink-500' }
      ];
    } else if (organization.role === 'wholesaler') {
      return [
        { id: 'scan-verify', label: 'Scan & Verify', icon: ScanLine, color: 'from-green-500 to-emerald-500' },
        { id: 'request-medicine', label: 'Request Medicine', icon: FileText, color: 'from-indigo-500 to-purple-500' },
        { id: 'stock-overview', label: 'Stock Overview', icon: Package, color: 'from-blue-500 to-cyan-500' },
        { id: 'view-wholesaler-requests', label: 'View Requests', icon: Eye, color: 'from-orange-500 to-red-500' },
        { id: 'my-requests', label: 'My Requests', icon: FileText, color: 'from-purple-500 to-pink-500' },
        { id: 'wholesaler-shipment-tracking', label: 'Shipment Tracking', icon: Truck, color: 'from-indigo-500 to-purple-500' },
        { id: 'alerts', label: 'Alerts', icon: AlertTriangle, color: 'from-yellow-500 to-orange-500' },
        { id: 'wholesaler-transaction-history', label: 'Transaction History', icon: History, color: 'from-gray-500 to-gray-600' },
        { id: 'wholesaler-view-trends', label: 'View Trends', icon: TrendingUp, color: 'from-purple-500 to-pink-500' }
      ];
    } else {
      return [
        { id: 'hospital-scan-verify', label: 'Scan & Verify', icon: ScanLine, color: 'from-green-500 to-emerald-500' },
        { id: 'dispense-medicine', label: 'Dispense Medicine', icon: Users, color: 'from-pink-500 to-rose-500' },
        { id: 'restock-request', label: 'Restock Request', icon: FileText, color: 'from-indigo-500 to-purple-500' },
        { id: 'hospital-stock-overview', label: 'Stock Overview', icon: Package, color: 'from-blue-500 to-cyan-500' },
        { id: 'hospital-my-requests', label: 'My Requests', icon: FileText, color: 'from-purple-500 to-pink-500' },
        { id: 'hospital-shipment-tracking', label: 'Shipment Tracking', icon: Truck, color: 'from-indigo-500 to-purple-500' },
        { id: 'hospital-alerts', label: 'Alerts', icon: AlertTriangle, color: 'from-yellow-500 to-orange-500' },
        { id: 'hospital-transaction-log', label: 'Transaction Log', icon: History, color: 'from-gray-500 to-gray-600' },
        { id: 'hospital-view-trends', label: 'View Trends', icon: TrendingUp, color: 'from-purple-500 to-pink-500' }
      ];
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      // Manufacturer tabs
      case 'add-medicine':
        return (
          <Forms.AddMedicine 
            organizationId={organization.id}
            organizationName={organization.name}
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'current-stock':
        return <Tables.ManufacturerStock organizationId={organization.id} refreshKey={refreshKey} />;
      case 'view-requests':
        return (
          <Tables.Requests 
            targetOrgId={organization.id}
            type="manufacturer_request"
            refreshKey={refreshKey}
            onApprove={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'shipment-tracking':
        return <Tables.Shipments organizationId={organization.id} refreshKey={refreshKey} />;
      case 'transaction-history':
        return <Tables.Transactions organizationId={organization.id} refreshKey={refreshKey} />;
      case 'view-trends':
        return <TrendAnalysisComponent organizationId={organization.id} refreshKey={refreshKey} />;

      // Wholesaler tabs
      case 'scan-verify':
        return (
          <Forms.ScanVerify
            organizationId={organization.id}
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'request-medicine':
        return (
          <Forms.RequestMedicine
            organizationId={organization.id}
            organizationName={organization.name}
            requestType="manufacturer_request"
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'stock-overview':
        return <Tables.WholesalerStock organizationId={organization.id} refreshKey={refreshKey} />;
      case 'view-wholesaler-requests':
        return (
          <Tables.Requests 
            targetOrgId={organization.id}
            type="wholesaler_request"
            refreshKey={refreshKey}
            onApprove={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'my-requests':
        return <Tables.MyRequests requesterOrgId={organization.id} refreshKey={refreshKey} />;
      case 'wholesaler-shipment-tracking':
        return <Tables.Shipments organizationId={organization.id} refreshKey={refreshKey} />;
      case 'alerts':
        return <Tables.WholesalerAlerts organizationId={organization.id} refreshKey={refreshKey} />;
      case 'wholesaler-transaction-history':
        return <Tables.Transactions organizationId={organization.id} refreshKey={refreshKey} />;
      case 'wholesaler-view-trends':
        return <TrendAnalysisComponent organizationId={organization.id} refreshKey={refreshKey} />;

      // Hospital tabs
      case 'hospital-scan-verify':
        return (
          <Forms.HospitalScanVerify
            organizationId={organization.id}
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'dispense-medicine':
        return (
          <Forms.DispenseMedicine
            organizationId={organization.id}
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'restock-request':
        return (
          <Forms.RequestMedicine
            organizationId={organization.id}
            organizationName={organization.name}
            requestType="wholesaler_request"
            onSuccess={(message) => {
              showNotification(message);
              refresh();
            }}
          />
        );
      case 'hospital-stock-overview':
        return <Tables.HospitalStock organizationId={organization.id} refreshKey={refreshKey} />;
      case 'hospital-my-requests':
        return <Tables.MyRequests requesterOrgId={organization.id} refreshKey={refreshKey} />;
      case 'hospital-shipment-tracking':
        return <Tables.Shipments organizationId={organization.id} refreshKey={refreshKey} />;
      case 'hospital-alerts':
        return <Tables.HospitalAlerts organizationId={organization.id} refreshKey={refreshKey} />;
      case 'hospital-transaction-log':
        return <Tables.Transactions organizationId={organization.id} refreshKey={refreshKey} />;
      case 'hospital-view-trends':
        return <TrendAnalysisComponent organizationId={organization.id} refreshKey={refreshKey} />;

      default:
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <Home className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to MedChain</h3>
            <p className="text-gray-600">Select a tab from the sidebar to get started</p>
          </div>
        );
    }
  };

  const tabs = getTabsForRole();
  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-lg font-bold">M</span>
              </div>
              <div className="ml-3">
                <h1 className="text-lg font-bold text-gray-900">MedChain</h1>
                <p className="text-xs text-gray-500 capitalize">{organization.role}</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Organization Info */}
          <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-gray-200">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-lg flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <div className="ml-3">
                <p className="text-sm font-semibold text-gray-900">{organization.name}</p>
                <p className="text-xs text-gray-600">ID: {organization.id}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-200 ${
                    isActive
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-lg transform scale-105`
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                    isActive ? 'bg-white/20' : 'bg-gray-100'
                  }`}>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-600'}`} />
                  </div>
                  <span className="font-medium text-sm">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={onLogout}
              className="w-full flex items-center px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200"
            >
              <div className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-red-100 flex items-center justify-center mr-3 transition-colors">
                <LogOut className="w-4 h-4" />
              </div>
              <span className="font-medium text-sm">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'ml-0'}`}>
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors mr-4"
                >
                  <Menu className="w-5 h-5 text-gray-600" />
                </button>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {activeTabData?.label || 'Dashboard'}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {organization.name} • {organization.role}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-cyan-50 px-4 py-2 rounded-lg">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">Online</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Notification */}
      {notification && (
        <div className="fixed top-6 right-6 bg-white border border-gray-200 text-gray-800 px-6 py-4 rounded-xl shadow-xl z-50 max-w-sm">
          <div className="flex items-start">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
              <CheckCircle className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-sm">{notification}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;