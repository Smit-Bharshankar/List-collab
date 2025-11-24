import { Client, Account, Databases } from 'appwrite';

// Initialize Appwrite Client
const client = new Client();

client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

// Initialize services
export const account = new Account(client);
export const databases = new Databases(client);

// Export client for realtime subscriptions
export { client };

// Export environment variables for easy access
export const config = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT,
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
  listsCollectionId: import.meta.env.VITE_APPWRITE_LISTS_COLLECTION_ID,
  listItemsCollectionId: import.meta.env.VITE_APPWRITE_LIST_ITEMS_COLLECTION_ID,
  activityLogsCollectionId: import.meta.env.VITE_APPWRITE_ACTIVITY_LOGS_COLLECTION_ID,
};
