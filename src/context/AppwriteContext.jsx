import { createContext, useContext } from 'react';
import { client, account, databases, config } from '../utils/appwrite';

const AppwriteContext = createContext();

export const AppwriteProvider = ({ children }) => {
  const value = {
    client,
    account,
    databases,
    config,
  };

  return (
    <AppwriteContext.Provider value={value}>
      {children}
    </AppwriteContext.Provider>
  );
};

export const useAppwrite = () => {
  const context = useContext(AppwriteContext);
  if (!context) {
    throw new Error('useAppwrite must be used within AppwriteProvider');
  }
  return context;
};
