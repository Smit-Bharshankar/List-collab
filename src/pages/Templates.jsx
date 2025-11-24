import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createList } from '../redux/slices/listsSlice';
import { createListItem } from '../redux/slices/listItemsSlice';
import Navbar from '../components/Navbar';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';

const TEMPLATES = [
  {
    id: 'grocery',
    title: 'Grocery Shopping',
    description: 'Essential items for your weekly grocery shopping',
    icon: '🛒',
    items: [
      'Milk',
      'Bread',
      'Eggs',
      'Fruits',
      'Vegetables',
      'Chicken',
      'Rice',
      'Pasta',
      'Cheese',
      'Yogurt',
    ],
  },
  {
    id: 'vacation',
    title: 'Vacation Packing',
    description: 'Everything you need for your next trip',
    icon: '✈️',
    items: [
      'Passport',
      'Tickets',
      'Clothes',
      'Toiletries',
      'Chargers',
      'Sunscreen',
      'Medications',
      'Travel adapter',
      'Camera',
      'Snacks',
    ],
  },
  {
    id: 'moving',
    title: 'Moving Checklist',
    description: 'Organize your move with this comprehensive list',
    icon: '📦',
    items: [
      'Hire movers',
      'Pack boxes',
      'Update address',
      'Transfer utilities',
      'Clean old place',
      'Disconnect internet',
      'Forward mail',
      'Return keys',
      'Take meter readings',
      'Unpack essentials',
    ],
  },
  {
    id: 'wedding',
    title: 'Wedding Planning',
    description: 'Plan your perfect wedding day',
    icon: '💒',
    items: [
      'Book venue',
      'Send invitations',
      'Hire photographer',
      'Choose caterer',
      'Buy dress/suit',
      'Book florist',
      'Order cake',
      'Arrange music',
      'Plan honeymoon',
      'Create seating chart',
    ],
  },
  {
    id: 'project',
    title: 'Project Launch',
    description: 'Steps to launch a successful project',
    icon: '🚀',
    items: [
      'Define requirements',
      'Create timeline',
      'Assign tasks',
      'Set up repository',
      'Design UI/UX',
      'Develop features',
      'Write tests',
      'Review code',
      'Deploy to production',
      'Monitor metrics',
    ],
  },
  {
    id: 'fitness',
    title: 'Fitness Goals',
    description: 'Track your fitness journey',
    icon: '💪',
    items: [
      'Morning run',
      'Gym workout',
      'Drink 8 glasses water',
      'Meal prep',
      'Yoga session',
      'Track calories',
      'Rest day',
      'Stretch routine',
      'Weigh in',
      'Plan next week',
    ],
  },
];

const Templates = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [creatingTemplate, setCreatingTemplate] = useState(null);

  const handleUseTemplate = async (template) => {
    if (!user) return;

    setCreatingTemplate(template.id);

    try {
      // Create the list
      const resultAction = await dispatch(
        createList({
          title: template.title,
          description: template.description,
          userId: user.$id,
          isPublic: false,
        })
      );

      if (createList.fulfilled.match(resultAction)) {
        const newList = resultAction.payload;

        // Create all items for the template
        const itemPromises = template.items.map((itemText, index) =>
          dispatch(
            createListItem({
              listId: newList.$id,
              text: itemText,
              userId: user.$id,
              index,
            })
          )
        );

        await Promise.all(itemPromises);

        // Navigate to the new list
        navigate(`/list/${newList.$id}`);
      }
    } catch (error) {
      console.error('Error creating template:', error);
    } finally {
      setCreatingTemplate(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <FiArrowLeft />
          Back to Dashboard
        </button>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            List Templates
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Start with a pre-made template and customize it to your needs
          </p>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES.map((template) => (
            <div
              key={template.id}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{template.icon}</span>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {template.title}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                {template.description}
              </p>

              {/* Preview Items */}
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Includes {template.items.length} items:
                </p>
                <div className="space-y-1">
                  {template.items.slice(0, 3).map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                      <FiCheck className="text-indigo-600 flex-shrink-0" />
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
                  {template.items.length > 3 && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 pl-6">
                      +{template.items.length - 3} more items
                    </p>
                  )}
                </div>
              </div>

              {/* Use Template Button */}
              <button
                onClick={() => handleUseTemplate(template)}
                disabled={creatingTemplate === template.id}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creatingTemplate === template.id ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Creating...
                  </span>
                ) : (
                  'Use This Template'
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Create From Scratch Card */}
        <div className="mt-6">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-md p-8 text-center">
            <h3 className="text-2xl font-bold text-white mb-2">
              Want to start from scratch?
            </h3>
            <p className="text-indigo-100 mb-4">
              Create a custom list with your own items
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-white text-indigo-600 hover:bg-gray-100 py-2 px-6 rounded-lg font-medium transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Templates;
