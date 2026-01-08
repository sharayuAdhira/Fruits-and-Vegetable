'use client';

import { Toaster } from "@/components/ui/toaster";
import { FirebaseProvider } from "@/firebase/provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseProvider>
      {children}
      <Toaster />
    </FirebaseProvider>
  );
}
