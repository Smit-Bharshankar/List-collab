import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyLists,
  fetchSharedLists,
  addListRealtime,
  updateListRealtime,
  deleteListRealtime,
} from '../redux/slices/listsSlice';
import { subscribeToLists } from '../utils/realtime';
import Navbar from '../components/Navbar';
import ListCard from '../components/ListCard';
import CreateListModal from '../components/CreateListModal';
import { FiPlus, FiFileText } from 'react-icons/fi';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { myLists, sharedLists, isLoading, error } = useSelector((state) => state.lists);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    if (user?.$id) {
      // Fetch user's own lists
      dispatch(fetchMyLists(user.$id));
      // Fetch lists shared with user
      dispatch(fetchSharedLists(user.$id));
    }
  }, [dispatch, user]);

  // Real-time subscription for lists
  useEffect(() => {
    if (!user?.$id) return;

    const unsubscribe = subscribeToLists((response) => {
      const { events, payload } = response;

      // Handle different event types
      if (events.includes('databases.*.collections.*.documents.*.create')) {
        dispatch(addListRealtime({ ...payload, currentUserId: user.$id }));
      } else if (events.includes('databases.*.collections.*.documents.*.update')) {
        dispatch(updateListRealtime(payload));
      } else if (events.includes('databases.*.collections.*.documents.*.delete')) {
        dispatch(deleteListRealtime(payload.$id));
      }
    });

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch, user]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Welcome back, {user?.name || 'User'}!
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your lists and collaborate with friends
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/templates')}
              className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-lg font-medium transition-colors shadow-md"
            >
              <FiFileText size={20} />
              Templates
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-md"
            >
              <FiPlus size={20} />
              New List
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* My Lists Section */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            My Lists ({myLists.length})
          </h3>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse"
                >
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : myLists.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myLists.map((list) => (
                <ListCard key={list.$id} list={list} isOwner={true} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 border-2 border-dashed border-gray-300 dark:border-gray-600 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">
                No lists yet
              </p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mb-6">
                Create your first list to get started
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                <FiPlus />
                Create List
              </button>
            </div>
          )}
        </div>

        {/* Shared Lists Section */}
        {sharedLists.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Shared with Me ({sharedLists.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sharedLists.map((list) => (
                <ListCard key={list.$id} list={list} isOwner={false} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Create List Modal */}
      <CreateListModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </div>
  );
};

export default Dashboard;
