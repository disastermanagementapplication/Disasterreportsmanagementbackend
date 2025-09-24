function MapView({ reports }) {
  const [selectedReport, setSelectedReport] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // Load Leaflet CSS and JS from CDN
    if (!document.querySelector('link[href*="leaflet"]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(css);
    }

    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        setMapLoaded(true);
      };
      document.body.appendChild(script);
    } else {
      setMapLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (mapLoaded && reports.length > 0) {
      initializeMap();
    }
  }, [mapLoaded, reports]);

  const initializeMap = () => {
    // Initialize map centered on a default location
    const map = window.L.map('disaster-map').setView([40.7128, -74.0060], 10); // Default to NYC

    // Add tile layer
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add markers for each report with location data
    reports.forEach((report) => {
      if (report.location) {
        // For demonstration, use a simple geocoding approximation
        // In a real app, you'd use a proper geocoding service
        const coords = getCoordinatesFromLocation(report.location);
        if (coords) {
          const marker = window.L.marker(coords).addTo(map);
          
          const popupContent = `
            <div class="p-2">
              <h3 class="font-semibold text-sm">${report.title}</h3>
              <p class="text-xs text-gray-600 mt-1">${report.category}</p>
              <p class="text-xs text-gray-500 mt-1">${report.location}</p>
              <div class="mt-2">
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClasses(report.status)}">
                  ${report.status}
                </span>
              </div>
            </div>
          `;
          
          marker.bindPopup(popupContent);
          
          marker.on('click', () => {
            setSelectedReport(report);
          });
        }
      }
    });

    // Fit map to show all markers if there are any
    const group = new window.L.featureGroup();
    reports.forEach((report) => {
      const coords = getCoordinatesFromLocation(report.location);
      if (coords) {
        window.L.marker(coords).addTo(group);
      }
    });
    
    if (group.getLayers().length > 0) {
      map.fitBounds(group.getBounds().pad(0.1));
    }
  };

  const getCoordinatesFromLocation = (location) => {
    // Simple location-to-coordinates mapping for demo
    // In production, use a proper geocoding service
    const locationMap = {
      // Major cities
      'new york': [40.7128, -74.0060],
      'los angeles': [34.0522, -118.2437],
      'chicago': [41.8781, -87.6298],
      'houston': [29.7604, -95.3698],
      'phoenix': [33.4484, -112.0740],
      'philadelphia': [39.9526, -75.1652],
      'san antonio': [29.4241, -98.4936],
      'san diego': [32.7157, -117.1611],
      'dallas': [32.7767, -96.7970],
      'san jose': [37.3382, -121.8863],
      'manhattan': [40.7831, -73.9712],
      'brooklyn': [40.6782, -73.9442],
      'queens': [40.7282, -73.7949],
      'bronx': [40.8448, -73.8648]
    };

    const lowercaseLocation = location.toLowerCase();
    
    // Check for exact matches first
    for (const [key, coords] of Object.entries(locationMap)) {
      if (lowercaseLocation.includes(key)) {
        return coords;
      }
    }
    
    // Generate random coordinates near NYC for demo purposes
    // In production, this would call a geocoding API
    const baseCoords = [40.7128, -74.0060];
    const randomOffset = 0.1;
    return [
      baseCoords[0] + (Math.random() - 0.5) * randomOffset,
      baseCoords[1] + (Math.random() - 0.5) * randomOffset
    ];
  };

  const getStatusClasses = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!mapLoaded) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">
          <i className="fas fa-map-marked-alt mr-2 text-gray-600"></i>
          Disaster Locations
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Geographic distribution of reported incidents
        </p>
      </div>
      
      <div className="relative">
        <div id="disaster-map" style={{ height: '400px', width: '100%' }}></div>
        
        {selectedReport && (
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-sm z-1000">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-sm">{selectedReport.title}</h3>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            <p className="text-xs text-gray-600 mb-2">{selectedReport.category}</p>
            <p className="text-xs text-gray-500 mb-2">{selectedReport.location}</p>
            <p className="text-xs text-gray-700 mb-3 line-clamp-2">{selectedReport.description}</p>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusClasses(selectedReport.status)}`}>
              {selectedReport.status}
            </span>
            {selectedReport.user && (
              <div className="mt-2 text-xs text-gray-500">
                Reported by: {selectedReport.user.name}
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="px-6 py-4 bg-gray-50">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {reports.length} incident{reports.length !== 1 ? 's' : ''} displayed
          </span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-400 rounded-full mr-1"></div>
              <span className="text-xs text-gray-600">Pending</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-400 rounded-full mr-1"></div>
              <span className="text-xs text-gray-600">In Progress</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-400 rounded-full mr-1"></div>
              <span className="text-xs text-gray-600">Resolved</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}