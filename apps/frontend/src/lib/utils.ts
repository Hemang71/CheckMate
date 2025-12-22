import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function getBackendUrl(): string {
  if (import.meta.env.VITE_APP_BACKEND_URL) {
    return import.meta.env.VITE_APP_BACKEND_URL;
  }

  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol;
    const hostname = window.location.hostname;
    return `${protocol}//${hostname}:3000`;
  }

  return 'http://localhost:3000';
}