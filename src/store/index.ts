import { createContext, useContext } from 'react';
import { appStore } from '@/store/appStore';
import { lineStore } from '@/store/lineStore';
import { settingStore } from '@/store/settingStore';

export const stores = { 
    appStore,
    lineStore,
    settingStore
};

export const RootStoreContext = createContext(stores);

export const useStores = () => useContext(RootStoreContext);
