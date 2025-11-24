import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchActivityLogs, clearLogs, addLogRealtime } from '../redux/slices/activitySlice';
import { subscribeToActivityLogs } from '../utils/realtime';
import { formatDistanceToNow } from 'date-fns';
import { FiClock } from 'react-icons/fi';

const ActivityLog = ({ listId }) => {
  const dispatch = useDispatch();
  const { logs, isLoading } = useSelector((state) => state.activity);

  useEffect(() => {
    if (listId) {
      dispatch(fetchActivityLogs(listId));
    }

    return () => {
      dispatch(clearLogs());
    };
  }, [dispatch, listId]);

  // Real-time subscription for activity logs
  useEffect(() => {
    if (!listId) return;

    const unsubscribe = subscribeToActivityLogs((response) => {
      const { events, payload } = response;

      // Only handle logs from this list
      if (payload.listId !== listId) return;

      if (events.includes('databases.*.collections.*.documents.*.create')) {
        dispatch(addLogRealtime(payload));
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch, listId]);

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Activity
        </h3>
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="animate-pulse flex gap-3">
              <div className="h-4 w-4 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <FiClock />
        Activity
      </h3>

      {logs.length > 0 ? (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div
              key={log.$id}
              className="flex gap-3 pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0 last:pb-0"
            >
              <div className="flex-shrink-0 mt-1">
                <div className="h-2 w-2 bg-indigo-600 rounded-full"></div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-white">
                  {log.message}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formatDistanceToNow(new Date(log.$createdAt), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
          No activity yet
        </p>
      )}
    </div>
  );
};

export default ActivityLog;
