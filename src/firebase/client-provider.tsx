'use client';
import { getClientFirebase } from './index';
import { FirebaseProvider } from './provider';
import type { ReactNode } from 'react';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const firebase = getClientFirebase();
  return <FirebaseProvider value={firebase}>{children}</FirebaseProvider>;
}
