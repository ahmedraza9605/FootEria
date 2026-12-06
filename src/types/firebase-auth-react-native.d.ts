import "@firebase/auth";

// Firebase Auth's React Native runtime exposes this helper without re-exporting
// it from the package's root declaration file.
declare module "@firebase/auth" {
  export function getReactNativePersistence(storage: {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }): import("@firebase/auth").Persistence;
}
