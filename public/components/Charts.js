function Charts({ stats }) {
  const [statusChart, setStatusChart] = useState(null);
  const [categoryChart, setCategoryChart] = useState(null);

  useEffect(() => {
    if (stats && stats.statusStats && stats.categoryStats) {
      // Cleanup existing charts
      if (statusChart) {
        statusChart.destroy();
      }
      if (categoryChart) {
        categoryChart.destroy();
      }

      // Create status chart
      const statusCtx = document.getElementById('statusChart');
      if (statusCtx) {
        const newStatusChart = new Chart(statusCtx, {
          type: 'doughnut',
          data: {
            labels: stats.statusStats.map(stat => stat._id),
            datasets: [{
              data: stats.statusStats.map(stat => stat.count),
              backgroundColor: [
                '#FCD34D', // Yellow for Pending
                '#3B82F6', // Blue for In Progress
                '#10B981', // Green for Resolved
                '#EF4444'  // Red for other
              ],
              borderWidth: 2,
              borderColor: '#ffffff'
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom',
                labels: {
                  padding: 20,
                  usePointStyle: true,
                  font: {
                    size: 12
                  }
                }
              },
              title: {
                display: true,
                text: 'Reports by Status',
                font: {
                  size: 16,
                  weight: 'bold'
                },
                padding: 20
              }
            }
          }
        });
        setStatusChart(newStatusChart);
      }

      // Create category chart
      const categoryCtx = document.getElementById('categoryChart');
      if (categoryCtx) {
        const newCategoryChart = new Chart(categoryCtx, {
          type: 'bar',
          data: {
            labels: stats.categoryStats.map(stat => stat._id),
            datasets: [{
              label: 'Number of Reports',
              data: stats.categoryStats.map(stat => stat.count),
              backgroundColor: [
                '#3B82F6', // Blue
                '#EF4444', // Red
                '#F59E0B', // Orange
                '#10B981', // Green
                '#8B5CF6'  // Purple
              ],
              borderColor: [
                '#1D4ED8',
                '#DC2626',
                '#D97706',
                '#059669',
                '#7C3AED'
              ],
              borderWidth: 1
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false
              },
              title: {
                display: true,
                text: 'Reports by Category',
                font: {
                  size: 16,
                  weight: 'bold'
                },
                padding: 20
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            }
          }
        });
        setCategoryChart(newCategoryChart);
      }
    }

    // Cleanup function
    return () => {
      if (statusChart) {
        statusChart.destroy();
      }
      if (categoryChart) {
        categoryChart.destroy();
      }
    };
  }, [stats]);

  if (!stats || !stats.statusStats || !stats.categoryStats) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No data available for charts</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Status Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="h-80">
          <canvas id="statusChart"></canvas>
        </div>
      </div>

      {/* Category Chart */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="h-80">
          <canvas id="categoryChart"></canvas>
        </div>
      </div>

      {/* Statistics Summary */}
      <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          <i className="fas fa-chart-bar mr-2 text-gray-600"></i>
          Statistics Summary
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.statusStats.reduce((sum, stat) => sum + stat.count, 0)}
            </div>
            <div className="text-sm text-gray-500">Total Reports</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {stats.statusStats.find(s => s._id === 'Pending')?.count || 0}
            </div>
            <div className="text-sm text-gray-500">Pending</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {stats.statusStats.find(s => s._id === 'In Progress')?.count || 0}
            </div>
            <div className="text-sm text-gray-500">In Progress</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {stats.statusStats.find(s => s._id === 'Resolved')?.count || 0}
            </div>
            <div className="text-sm text-gray-500">Resolved</div>
          </div>
        </div>
        
        <div className="mt-6 border-t pt-4">
          <h4 className="text-md font-medium text-gray-900 mb-2">Category Breakdown</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {stats.categoryStats.map((stat, index) => (
              <div key={stat._id} className="text-center">
                <div className="text-lg font-semibold text-gray-800">
                  {stat.count}
                </div>
                <div className="text-sm text-gray-500">{stat._id}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
