import { useState } from 'react';

function ProgressModal({ task, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    workDone: '',
    progress: task.progress
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Client-side validation
    if (formData.workDone.trim().length < 10) {
      setError('Work description must be at least 10 characters');
      return;
    }
    
    if (formData.workDone.trim().length > 1000) {
      setError('Work description must not exceed 1000 characters');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      const errorMsg = error.response?.data?.errors?.[0]?.msg || 
                       error.response?.data?.message || 
                       'Failed to update progress';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-2xl font-bold mb-4">Update Daily Progress</h3>
        
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-2">
              Work Done Today
              <span className="text-sm text-gray-500 ml-2">
                ({formData.workDone.trim().length}/1000 characters, min 10)
              </span>
            </label>
            <textarea
              required
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.workDone}
              onChange={(e) => {
                setFormData({ ...formData, workDone: e.target.value });
                setError('');
              }}
              placeholder="Describe what you accomplished today... (minimum 10 characters)"
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Progress: {formData.progress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              className="w-full"
              value={formData.progress}
              onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
            />
            <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all"
                style={{ width: `${formData.progress}%` }}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Progress'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProgressModal;
