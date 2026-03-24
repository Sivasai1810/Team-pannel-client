import { useState, useEffect } from 'react';
import { taskService } from '../services/api';
import TaskCard from '../components/TaskCard';
import ProgressModal from '../components/ProgressModal';
import TaskHistoryModal from '../components/TaskHistoryModal';
import ProfileModal from '../components/ProfileModal';

function StaffDashboard({ user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await taskService.getTasks();
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProgress = async (formData) => {
    try {
      await taskService.updateProgress({
        taskId: selectedTask._id,
        workDone: formData.workDone,
        progress: Number(formData.progress)
      });
      fetchTasks();
    } catch (error) {
      console.error('Progress update error:', error.response?.data || error.message);
      alert(error.response?.data?.message || 'Failed to update progress');
      throw error;
    }
  };

  const handleViewDetails = (task) => {
    setSelectedTask(task);
    setShowHistoryModal(true);
  };

  const handleAddProgress = (task) => {
    setSelectedTask(task);
    setShowProgressModal(true);
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'completed').length;
    const inProgress = tasks.filter(t => t.status === 'in_progress').length;
    const notStarted = tasks.filter(t => t.status === 'not_started').length;
    return { total, completed, inProgress, notStarted };
  };

  const stats = getTaskStats();

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">My Tasks</h1>
            <p className="text-sm text-gray-600">Welcome, {currentUser.name}</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowProfileModal(true)}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
            >
              Profile
            </button>
            <button
              onClick={onLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 text-sm mb-2">Total Tasks</h3>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 text-sm mb-2">Completed</h3>
            <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 text-sm mb-2">In Progress</h3>
            <p className="text-3xl font-bold text-yellow-600">{stats.inProgress}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-gray-600 text-sm mb-2">Not Started</h3>
            <p className="text-3xl font-bold text-gray-600">{stats.notStarted}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600">Loading tasks...</div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600 text-lg">No tasks assigned yet</p>
            <p className="text-gray-500 mt-2">Check back later for new assignments</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map(task => (
              <div key={task._id} className="relative">
                <TaskCard
                  task={task}
                  onViewDetails={handleViewDetails}
                  showProgress={false}
                />
                {task.status !== 'completed' && (
                  <button
                    onClick={() => handleAddProgress(task)}
                    className="absolute top-4 right-4 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition text-sm"
                  >
                    + Update
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showProgressModal && selectedTask && (
        <ProgressModal
          task={selectedTask}
          onClose={() => {
            setShowProgressModal(false);
            setSelectedTask(null);
          }}
          onSubmit={handleUpdateProgress}
        />
      )}

      {showHistoryModal && selectedTask && (
        <TaskHistoryModal
          task={selectedTask}
          onClose={() => {
            setShowHistoryModal(false);
            setSelectedTask(null);
          }}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          user={currentUser}
          onClose={() => setShowProfileModal(false)}
          onUpdate={(updatedUser) => setCurrentUser(updatedUser)}
        />
      )}
    </div>
  );
}

export default StaffDashboard;
