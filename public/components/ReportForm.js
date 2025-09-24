function ReportForm({ report, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    title: report?.title || '',
    description: report?.description || '',
    category: report?.category || 'Other',
    location: report?.location || '',
    mediaUrl: report?.mediaUrl || ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState(report?.mediaUrl || '');

  const categories = [
    'Flood',
    'Fire',
    'Accident',
    'Health Emergency',
    'Other'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
  };

  const uploadFile = async () => {
    if (!selectedFile) return null;

    setUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('media', selectedFile);

      const response = await api.post('/upload', uploadFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      const fileUrl = response.data.fileUrl;
      setUploadedFileUrl(fileUrl);
      return fileUrl;
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalMediaUrl = formData.mediaUrl || uploadedFileUrl;

      // Upload file if one is selected
      if (selectedFile) {
        finalMediaUrl = await uploadFile();
      }

      // Submit report with media URL
      const reportData = {
        ...formData,
        mediaUrl: finalMediaUrl
      };

      await onSubmit(reportData);
    } catch (error) {
      setError(error.response?.data?.error || error.message || 'Failed to submit report');
      setLoading(false);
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
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            <i className="fas fa-file-alt mr-2 text-gray-600"></i>
            {report ? 'Edit Report' : 'Submit New Report'}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Please provide detailed information about the disaster incident
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Title *
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="Brief description of the incident"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category *
            </label>
            <select
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <div className="mt-2 flex items-center text-sm text-gray-500">
              <i className={`${getCategoryIcon(formData.category)} mr-2`}></i>
              Selected category: {formData.category}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Location *
            </label>
            <input
              type="text"
              name="location"
              required
              value={formData.location}
              onChange={handleChange}
              placeholder="Specific address or area description"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-1 text-sm text-gray-500">
              Please be as specific as possible to help emergency responders
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description *
            </label>
            <textarea
              name="description"
              required
              rows={5}
              value={formData.description}
              onChange={handleChange}
              placeholder="Detailed description of the incident, including what happened, when it occurred, severity, number of people affected, etc."
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Media (Optional)
            </label>
            
            {/* File Upload Section */}
            <div className="mt-2">
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2"></i>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">Images or videos (MAX 50MB)</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                  />
                </label>
              </div>
              
              {/* Selected File Display */}
              {selectedFile && (
                <div className="mt-2 p-3 bg-blue-50 rounded-md">
                  <div className="flex items-center">
                    <i className="fas fa-file text-blue-500 mr-2"></i>
                    <span className="text-sm text-gray-700">
                      {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                </div>
              )}
              
              {/* Uploaded File Display */}
              {uploadedFileUrl && !selectedFile && (
                <div className="mt-2 p-3 bg-green-50 rounded-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <i className="fas fa-check-circle text-green-500 mr-2"></i>
                      <span className="text-sm text-gray-700">Media uploaded successfully</span>
                    </div>
                    <a
                      href={uploadedFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-500 text-sm"
                    >
                      <i className="fas fa-external-link-alt mr-1"></i>
                      View
                    </a>
                  </div>
                </div>
              )}
              
              {/* URL Input Alternative */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Or provide a media URL
                </label>
                <input
                  type="url"
                  name="mediaUrl"
                  value={formData.mediaUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <p className="mt-2 text-sm text-gray-500">
                Upload photos or videos of the incident, or provide a link to existing media
              </p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <i className="fas fa-exclamation-circle text-red-400"></i>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : loading ? 'Submitting...' : (report ? 'Update Report' : 'Submit Report')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
