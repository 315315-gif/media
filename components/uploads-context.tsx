import React, { createContext, useContext, useMemo, useState } from 'react';

export type UploadMediaType = 'image' | 'video';

export type UploadItem = {
  id: string;
  category: string;
  title: string;
  description?: string;
  mediaUrl: string;
  mediaType: UploadMediaType;
  createdAt: number;
};

type UploadsContextValue = {
  uploads: UploadItem[];
  addUpload: (item: Omit<UploadItem, 'id' | 'createdAt'>) => void;
  getUploadsByCategory: (category: string) => UploadItem[];
};

const UploadsContext = createContext<UploadsContextValue | null>(null);

export function UploadsProvider({ children }: { children: React.ReactNode }) {
  const [uploads, setUploads] = useState<UploadItem[]>([]);

  const value = useMemo<UploadsContextValue>(() => {
    const addUpload: UploadsContextValue['addUpload'] = (item) => {
      setUploads((prev) => [
        {
          ...item,
          id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    };

    const getUploadsByCategory: UploadsContextValue['getUploadsByCategory'] = (category) => {
      return uploads.filter((u) => u.category === category);
    };

    return { uploads, addUpload, getUploadsByCategory };
  }, [uploads]);

  return <UploadsContext.Provider value={value}>{children}</UploadsContext.Provider>;
}

export function useUploads() {
  const ctx = useContext(UploadsContext);
  if (!ctx) throw new Error('useUploads must be used within UploadsProvider');
  return ctx;
}
