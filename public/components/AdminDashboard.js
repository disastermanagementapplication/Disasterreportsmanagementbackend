function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'reports') {
        const [reportsRes, statsRes] = await Promise.all([
          api.get('/admin/reports'),
          api.get('/admin/stats')
        ]);
        setReports(reportsRes.data);
        setStats(statsRes.data);
      } else if (activeTab === 'users') {
        const response = await api.get('/admin/users');
        setUsers(response.data);
      } else if (activeTab === 'audit') {
        const response = await api.get('/admin/audit-logs');
        setAuditLogs(response.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (reportId, status) => {
    try {
      await api.put(`/admin/reports/${reportId}/status`, { status });
      loadData();
    } catch (error) {
      console.error('Error updating report status:', error);
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role });
      loadData();
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const deactivateUser = async (userId) => {
    if (window.confirm('Are you sure you want to deactivate this user?')) {
      try {
        await api.put(`/admin/users/${userId}/deactivate`);
        loadData();
      } catch (error) {
        console.error('Error deactivating user:', error);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Flood': return 'fas fa-water';
      case 'Fire': return 'fas fa-fire';
      case 'Accident': return 'fas fa-car-crash';
      case 'Health Emergency': return 'fas fa-plus-circle';
      default: return 'fas fa-exclamation-triangle';
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Manage reports, users, and system activities
          </p>
        </div>
      </div>

      {/* Statistics Overview */}
      {stats && activeTab === 'reports' && (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-clipboard-list text-2xl text-blue-600"></i>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Reports</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.reports.statusStats.reduce((sum, stat) => sum + stat.count, 0)}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-users text-2xl text-green-600"></i>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.users.total}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-clock text-2xl text-yellow-600"></i>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pending Reports</dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.reports.statusStats.find(s => s._id === 'Pending')?.count || 0}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <i className="fas fa-user-shield text-2xl text-purple-600"></i>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Active Users</dt>
                    <dd className="text-lg font-medium text-gray-900">{stats.users.active}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8">
        <div className="sm:hidden">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          >
            <option value="reports">Reports</option>
            <option value="map">Map View</option>
            <option value="users">Users</option>
            <option value="audit">Audit Logs</option>
          </select>
        </div>
        <div className="hidden sm:block">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'reports', name: 'Reports', icon: 'fas fa-clipboard-list' },
                { id: 'map', name: 'Map View', icon: 'fas fa-map-marked-alt' },
                { id: 'users', name: 'Users', icon: 'fas fa-users' },
                { id: 'audit', name: 'Audit Logs', icon: 'fas fa-history' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm`}
                >
                  <i className={`${tab.icon} mr-2`}></i>
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : (
          <>
            {/* Reports Tab */}
            {activeTab === 'reports' && (
              <div>
                {stats && (
                  <div className="mb-8">
                    <Charts stats={stats.reports} />
                  </div>
                )}
                
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                  <ul className="divide-y divide-gray-200">
                    {reports.length === 0 ? (
                      <li className="px-6 py-8 text-center text-gray-500">
                        No reports found
                      </li>
                    ) : (
                      reports.map((report) => (
                        <li key={report._id} className="px-6 py-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <div className="flex-shrink-0">
                                <i className={`${getCategoryIcon(report.category)} text-xl text-gray-600`}></i>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {report.title}
                                </div>
                                <div className="text-sm text-gray-500">
                                  by {report.user.name} ({report.user.email})
                                </div>
                                <div className="text-sm text-gray-500">
                                  <i className="fas fa-map-marker-alt mr-1"></i>
                                  {report.location}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                                {report.status}
                              </span>
                              <select
                                value={report.status}
                                onChange={(e) => updateReportStatus(report._id, e.target.value)}
                                className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                            </div>
                          </div>
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">{report.description}</p>
                          </div>
                          <div className="mt-2 flex justify-between text-xs text-gray-500">
                            <span>Category: {report.category}</span>
                            <span>Created: {new Date(report.createdAt).toLocaleString()}</span>
                          </div>
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              </div>
            )}

            {/* Map Tab */}
            {activeTab === 'map' && (
              <div>
                <MapView reports={reports} />
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                  {users.length === 0 ? (
                    <li className="px-6 py-8 text-center text-gray-500">
                      No users found
                    </li>
                  ) : (
                    users.map((user) => (
                      <li key={user._id} className="px-6 py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-sm font-medium">
                                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                                </span>
                              </div>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {user.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {user.email}
                              </div>
                              {user.phone && (
                                <div className="text-sm text-gray-500">
                                  <i className="fas fa-phone mr-1"></i>
                                  {user.phone}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                            <select
                              value={user.role}
                              onChange={(e) => updateUserRole(user._id, e.target.value)}
                              className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                            {user.isActive && (
                              <button
                                onClick={() => deactivateUser(user._id)}
                                className="text-red-600 hover:text-red-900 text-sm"
                              >
                                Deactivate
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Joined: {new Date(user.createdAt).toLocaleDateString()}
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}

            {/* Audit Logs Tab */}
            {activeTab === 'audit' && (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                  {auditLogs.length === 0 ? (
                    <li className="px-6 py-8 text-center text-gray-500">
                      No audit logs found
                    </li>
                  ) : (
                    auditLogs.map((log, index) => (
                      <li key={index} className="px-6 py-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <i className="fas fa-history text-gray-600"></i>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {log.action.replace(/_/g, ' ')}
                              </div>
                              <div className="text-sm text-gray-500">
                                by {log.admin.name} ({log.admin.email})
                              </div>
                              <div className="text-sm text-gray-500">
                                Target: {log.targetType} ({log.targetId})
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(log.timestamp).toLocaleString()}
                          </div>
                        </div>
                        {log.details && Object.keys(log.details).length > 0 && (
                          <div className="mt-2 text-xs text-gray-600">
                            Details: {JSON.stringify(log.details)}
                          </div>
                        )}
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
