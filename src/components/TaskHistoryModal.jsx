import { useState, useEffect } from 'react';
import { taskService } from '../services/api';

function TaskHistoryModal({ task, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await taskService.getTaskLogs(task._id);
        setLogs(response.data.logs);
      } catch (error) {
        console.error('Failed to fetch logs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [task._id]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold">Task History</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold text-lg">{task.title}</h4>
          <p className="text-gray-600 text-sm mt-1">{task.description}</p>
        </div>

        {loading ? (
          <div className="text-center py-8">Loading history...</div>
        ) : logs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No progress updates yet</div>
        ) : (
          <div className="space-y-4">
            {logs.map((log, index) => (
              <div key={log._id} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm text-gray-500">{formatDate(log.date)}</span>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
                    {log.progress}%
                  </span>
                </div>
                <p className="text-gray-700">{log.workDone}</p>
                <p className="text-sm text-gray-500 mt-1">By: {log.userId?.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskHistoryModal;
