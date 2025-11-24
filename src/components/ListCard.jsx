import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { deleteList, updateList } from '../redux/slices/listsSlice';
import { FiEdit2, FiTrash2, FiLock, FiGlobe, FiMoreVertical } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

const ListCard = ({ list, isOwner }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${list.title}"?`)) {
      await dispatch(deleteList(list.$id));
    }
    setShowMenu(false);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    setIsEditing(true);
    setShowMenu(false);
  };

  const handleSaveEdit = async (e) => {
    e.stopPropagation();
    if (editTitle.trim() && editTitle !== list.title) {
      await dispatch(updateList({ listId: list.$id, updates: { title: editTitle } }));
    }
    setIsEditing(false);
  };

  const handleTogglePrivacy = async (e) => {
    e.stopPropagation();
    await dispatch(updateList({ listId: list.$id, updates: { isPublic: !list.isPublic } }));
    setShowMenu(false);
  };

  const handleCardClick = () => {
    if (!isEditing) {
      navigate(`/list/${list.$id}`);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer relative border border-gray-200 dark:border-gray-700"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        {isEditing ? (
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveEdit(e);
              if (e.key === 'Escape') setIsEditing(false);
            }}
            onClick={(e) => e.stopPropagation()}
            autoFocus
            className="flex-1 text-xl font-semibold text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded border-2 border-indigo-500 focus:outline-none"
          />
        ) : (
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white flex-1">
            {list.title}
          </h3>
        )}

        {/* Menu Button (only for owners) */}
        {isOwner && !isEditing && (
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <FiMoreVertical className="text-gray-500 dark:text-gray-400" />
            </button>

            {/* Dropdown Menu */}
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-xl border border-gray-200 dark:border-gray-600 z-10">
                <button
                  onClick={handleEdit}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-t-lg"
                >
                  <FiEdit2 /> Edit
                </button>
                <button
                  onClick={handleTogglePrivacy}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                >
                  {list.isPublic ? <FiLock /> : <FiGlobe />}
                  {list.isPublic ? 'Make Private' : 'Make Public'}
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-b-lg"
                >
                  <FiTrash2 /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Description */}
      {list.description && (
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
          {list.description}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          {list.isPublic ? (
            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
              <FiGlobe size={14} /> Public
            </span>
          ) : (
            <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
              <FiLock size={14} /> Private
            </span>
          )}
        </div>

        <span className="text-gray-500 dark:text-gray-400 text-xs">
          {formatDistanceToNow(new Date(list.$createdAt), { addSuffix: true })}
        </span>
      </div>

      {/* Collaborators count (if any) */}
      {list.collaborators && list.collaborators.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {list.collaborators.length} collaborator{list.collaborators.length > 1 ? 's' : ''}
          </span>
        </div>
      )}
    </div>
  );
};

export default ListCard;
