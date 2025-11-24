import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateList, copyList } from '../redux/slices/listsSlice';
import { FiX, FiCopy, FiCheck, FiUserPlus, FiTrash2 } from 'react-icons/fi';
import { getCollaboratorsWithRoles } from '../utils/permissions';

const ShareModal = ({ isOpen, onClose, list, currentUserId }) => {
  const dispatch = useDispatch();
  const [copied, setCopied] = useState(false);
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState('viewer');
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !list) return null;

  const shareUrl = `${window.location.origin}/list/${list.$id}`;
  const isOwner = list.ownerId === currentUserId;
  const collaborators = getCollaboratorsWithRoles(list);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddCollaborator = async () => {
    if (!userId.trim()) return;

    // Validate user ID format
    if (userId.length < 20) {
      setError('Invalid User ID. Please enter a valid Appwrite user ID.');
      return;
    }

    // Check if user is already a collaborator
    if (list.collaborators?.includes(userId)) {
      setError('This user is already a collaborator.');
      return;
    }

    // Check if adding self
    if (userId === currentUserId) {
      setError('You cannot add yourself as a collaborator.');
      return;
    }

    setIsAdding(true);
    setError('');

    try {
      const updatedCollaborators = [...(list.collaborators || []), userId];
      const roleMap = JSON.parse(list.roleMap || '{}');
      roleMap[userId] = role;

      await dispatch(updateList({
        listId: list.$id,
        updates: {
          collaborators: updatedCollaborators,
          roleMap: JSON.stringify(roleMap),
        },
      })).unwrap();

      setUserId('');
      setRole('viewer');
    } catch (error) {
      console.error('Error adding collaborator:', error);
      setError('Failed to add collaborator. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveCollaborator = async (userId) => {
    try {
      const updatedCollaborators = list.collaborators.filter(id => id !== userId);
      const roleMap = JSON.parse(list.roleMap || '{}');
      delete roleMap[userId];

      await dispatch(updateList({
        listId: list.$id,
        updates: {
          collaborators: updatedCollaborators,
          roleMap: JSON.stringify(roleMap),
        },
      }));
    } catch (error) {
      console.error('Error removing collaborator:', error);
    }
  };

  const handleCopyList = async () => {
    await dispatch(copyList({ originalListId: list.$id, userId: currentUserId }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Share "{list.title}"</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <FiX className="text-gray-500 dark:text-gray-400" size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Copy Link Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Share link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={shareUrl}
                readOnly
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
              >
                {copied ? <FiCheck /> : <FiCopy />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {list.isPublic
                ? 'Anyone with this link can view this list'
                : 'Only people you\'ve shared with can access this list'}
            </p>
          </div>

          {/* Add Collaborator (Owner only) */}
          {isOwner && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Add collaborators
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter user ID"
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white text-sm"
                />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
                <button
                  onClick={handleAddCollaborator}
                  disabled={isAdding || !userId.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  <FiUserPlus />
                  {isAdding ? 'Adding...' : 'Add'}
                </button>
              </div>
              {error && (
                <p className="text-xs text-red-600 dark:text-red-400 mb-2">
                  {error}
                </p>
              )}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                To find your User ID: Click your profile in the top right. Users need to share their User ID with you.
              </p>
            </div>
          )}

          {/* Collaborators List */}
          {collaborators.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                People with access
              </label>
              <div className="space-y-2">
                {collaborators.map((collab) => (
                  <div
                    key={collab.userId}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        User ID: {collab.userId.slice(0, 8)}...
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {collab.role}
                      </p>
                    </div>
                    {isOwner && (
                      <button
                        onClick={() => handleRemoveCollaborator(collab.userId)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Copy List Button */}
          {!isOwner && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleCopyList}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
              >
                <FiCopy />
                Copy this list to my account
              </button>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                Create your own copy that you can edit independently
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
