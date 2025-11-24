import { client, config } from './appwrite';

/**
 * Subscribe to realtime updates for a collection
 * @param {string} collectionId - The collection to subscribe to
 * @param {Function} callback - Callback function to handle updates
 * @param {string} documentId - Optional specific document ID to subscribe to
 * @returns {Function} Unsubscribe function
 */
export const subscribeToCollection = (collectionId, callback, documentId = null) => {
  const channels = documentId
    ? [`databases.${config.databaseId}.collections.${collectionId}.documents.${documentId}`]
    : [`databases.${config.databaseId}.collections.${collectionId}.documents`];

  const unsubscribe = client.subscribe(channels, (response) => {
    callback(response);
  });

  return unsubscribe;
};

/**
 * Subscribe to list updates
 * @param {Function} callback - Callback function
 * @param {string} listId - Optional specific list ID
 * @returns {Function} Unsubscribe function
 */
export const subscribeToLists = (callback, listId = null) => {
  return subscribeToCollection(config.listsCollectionId, callback, listId);
};

/**
 * Subscribe to list items updates
 * @param {Function} callback - Callback function
 * @param {string} itemId - Optional specific item ID
 * @returns {Function} Unsubscribe function
 */
export const subscribeToListItems = (callback, itemId = null) => {
  return subscribeToCollection(config.listItemsCollectionId, callback, itemId);
};

/**
 * Subscribe to activity logs
 * @param {Function} callback - Callback function
 * @param {string} logId - Optional specific log ID
 * @returns {Function} Unsubscribe function
 */
export const subscribeToActivityLogs = (callback, logId = null) => {
  return subscribeToCollection(config.activityLogsCollectionId, callback, logId);
};
