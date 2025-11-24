import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchListItems,
  createListItem,
  reorderItems,
  reorderItemsOptimistic,
  clearItems,
  addItemRealtime,
  updateItemRealtime,
  deleteItemRealtime,
} from '../redux/slices/listItemsSlice';
import { databases, config } from '../utils/appwrite';
import { subscribeToListItems } from '../utils/realtime';
import { canEdit } from '../utils/permissions';
import Navbar from '../components/Navbar';
import ListItem from '../components/ListItem';
import ShareModal from '../components/ShareModal';
import ActivityLog from '../components/ActivityLog';
import { FiArrowLeft, FiPlus, FiLock, FiGlobe, FiShare2 } from 'react-icons/fi';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

const ListView = () => {
  const { listId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, isLoading, error } = useSelector((state) => state.listItems);

  const [list, setList] = useState(null);
  const [newItemText, setNewItemText] = useState('');
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch list details
  useEffect(() => {
    const fetchList = async () => {
      try {
        const response = await databases.getDocument(
          config.databaseId,
          config.listsCollectionId,
          listId
        );
        setList(response);
        setIsLoadingList(false);
      } catch (error) {
        console.error('Error fetching list:', error);
        setIsLoadingList(false);
      }
    };

    fetchList();
  }, [listId]);

  // Fetch list items
  useEffect(() => {
    if (listId) {
      dispatch(fetchListItems(listId));
    }

    // Cleanup on unmount
    return () => {
      dispatch(clearItems());
    };
  }, [dispatch, listId]);

  // Real-time subscription for list items
  useEffect(() => {
    if (!listId) return;

    const unsubscribe = subscribeToListItems((response) => {
      const { events, payload } = response;

      // Only handle items from this list
      if (payload.listId !== listId) return;

      // Handle different event types
      if (events.includes('databases.*.collections.*.documents.*.create')) {
        dispatch(addItemRealtime(payload));
      } else if (events.includes('databases.*.collections.*.documents.*.update')) {
        dispatch(updateItemRealtime(payload));
      } else if (events.includes('databases.*.collections.*.documents.*.delete')) {
        dispatch(deleteItemRealtime(payload.$id));
      }
    });

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [dispatch, listId]);

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    await dispatch(
      createListItem({
        listId,
        text: newItemText,
        userId: user.$id,
      })
    );

    setNewItemText('');
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.$id === active.id);
      const newIndex = items.findIndex((item) => item.$id === over.id);

      const reorderedItems = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
        ...item,
        index,
      }));

      // Optimistic update
      dispatch(reorderItemsOptimistic(reorderedItems));

      // Save to backend
      dispatch(reorderItems({ items: reorderedItems, userId: user.$id }));
    }
  };

  if (isLoadingList) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  if (!list) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">List not found</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-indigo-600 hover:text-indigo-700"
            >
              Go back to dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const checkedCount = items.filter((item) => item.checked).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (checkedCount / totalCount) * 100 : 0;
  const userCanEdit = canEdit(list, user?.$id);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>

        {/* List Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {list.title}
              </h1>
              {list.description && (
                <p className="text-gray-600 dark:text-gray-400">{list.description}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              {list.isPublic ? (
                <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm">
                  <FiGlobe /> Public
                </span>
              ) : (
                <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-sm">
                  <FiLock /> Private
                </span>
              )}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
              >
                <FiShare2 />
                Share
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          {totalCount > 0 && (
            <div>
              <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>Progress</span>
                <span>
                  {checkedCount} of {totalCount} completed
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Add Item Form - Only for users who can edit */}
        {userCanEdit && (
          <form onSubmit={handleAddItem} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Add a new item..."
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={!newItemText.trim() || isLoading}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiPlus />
              Add
            </button>
          </div>
          </form>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Two Column Layout: Items + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Items List with Drag and Drop */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 animate-pulse"
              >
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((item) => item.$id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {items.map((item) => (
                  <ListItem key={item.$id} item={item} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 border-2 border-dashed border-gray-300 dark:border-gray-600 text-center">
            <p className="text-gray-500 dark:text-gray-400">No items yet</p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
              Add your first item above
            </p>
          </div>
        )}
          </div>

          {/* Activity Log Column */}
          <div>
            <ActivityLog listId={listId} />
          </div>
        </div>

        {/* Share Modal */}
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          list={list}
          currentUserId={user?.$id}
        />
      </div>
    </div>
  );
};

export default ListView;
