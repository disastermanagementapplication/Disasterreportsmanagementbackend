function Dashboard() {
  const [reports, setReports] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    loadReports();
    loadStats();
  }, []);

  const loadReports = async () => {
    try {
      const response = await api.get('/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.get('/reports/stats/data');
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSubmit = async (reportData) => {
    try {
      if (editingReport) {
        await api.put(`/reports/${editingReport._id}`, reportData);
      } else {
        await api.post('/reports', reportData);
      }
      
      setShowForm(false);
      setEditingReport(null);
      loadReports();
      loadStats();
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await api.delete(`/reports/${id}`);
        loadReports();
        loadStats();
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    }
  };

  const handleEdit = (report) => {
    setEditingReport(report);
    setShowForm(true);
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

  if (showForm) {
    return (
      <ReportForm
        report={editingReport}
        onSubmit={handleSubmit}
        onCancel={() => {
          setShowForm(false);
          setEditingReport(null);
        }}
      />
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">My Dashboard</h1>
          <p className="mt-2 text-sm text-gray-700">
            Submit and manage your disaster reports
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <i className="fas fa-plus mr-2"></i>
            New Report
          </button>
        </div>
      </div>

      {/* Statistics */}
      {stats && (
        <div className="mt-8">
          <Charts stats={stats} />
        </div>
      )}

      {/* Reports List */}
      <div className="mt-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-12">
            <i className="fas fa-clipboard-list text-4xl text-gray-400 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No reports yet</h3>
            <p className="text-gray-500 mb-4">Get started by submitting your first disaster report.</p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <i className="fas fa-plus mr-2"></i>
              Submit Report
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <div key={report._id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <i className={`${getCategoryIcon(report.category)} text-2xl text-gray-600`}></i>
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-medium text-gray-900 truncate">
                          {report.title}
                        </h3>
                        <p className="text-sm text-gray-500">{report.category}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {report.description}
                    </p>
                  </div>
                  
                  <div className="mt-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <i className="fas fa-map-marker-alt mr-1"></i>
                      <span className="truncate">{report.location}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <i className="fas fa-calendar mr-1"></i>
                      <span>{new Date(report.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {report.mediaUrl && (
                    <div className="mt-4">
                      <a
                        href={report.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-500 text-sm"
                      >
                        <i className="fas fa-link mr-1"></i>
                        View Media
                      </a>
                    </div>
                  )}
                  
                  <div className="mt-6 flex justify-end space-x-2">
                    <button
                      onClick={() => handleEdit(report)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <i className="fas fa-edit mr-1"></i>
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(report._id)}
                      className="inline-flex items-center px-3 py-1.5 border border-red-300 text-xs font-medium rounded text-red-700 bg-white hover:bg-red-50"
                    >
                      <i className="fas fa-trash mr-1"></i>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
