import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateListItem, deleteListItem, toggleItemChecked } from '../redux/slices/listItemsSlice';
import { FiTrash2 } from 'react-icons/fi';
import { MdDragIndicator } from 'react-icons/md';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ListItem = ({ item }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(item.text);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.$id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleToggle = () => {
    dispatch(
      toggleItemChecked({
        itemId: item.$id,
        checked: !item.checked,
        userId: user.$id,
      })
    );
  };

  const handleDelete = () => {
    if (window.confirm('Delete this item?')) {
      dispatch(deleteListItem(item.$id));
    }
  };

  const handleSaveEdit = () => {
    if (editText.trim() && editText !== item.text) {
      dispatch(
        updateListItem({
          itemId: item.$id,
          updates: { text: editText },
          userId: user.$id,
        })
      );
    }
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group flex items-center gap-3 bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <MdDragIndicator size={20} />
      </button>

      {/* Checkbox */}
      <input
        type="checkbox"
        checked={item.checked}
        onChange={handleToggle}
        className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer"
      />

      {/* Text */}
      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleSaveEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSaveEdit();
            if (e.key === 'Escape') setIsEditing(false);
          }}
          autoFocus
          className="flex-1 px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white border-2 border-indigo-500 rounded focus:outline-none"
        />
      ) : (
        <span
          onClick={() => setIsEditing(true)}
          className={`flex-1 cursor-pointer ${
            item.checked
              ? 'line-through text-gray-400 dark:text-gray-500'
              : 'text-gray-900 dark:text-white'
          }`}
        >
          {item.text}
        </span>
      )}

      {/* Delete Button */}
      <button
        onClick={handleDelete}
        className="text-red-500 hover:text-red-700 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <FiTrash2 size={18} />
      </button>
    </div>
  );
};

export default ListItem;
