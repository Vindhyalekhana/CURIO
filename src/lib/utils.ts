import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatStatusLabel(status: string): string {
  switch (status) {
    case "want_to_read":
      return "To Read";
    case "want_to_watch":
      return "To Watch";
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "on_hold":
      return "On Hold";
    case "abandoned":
      return "Shelved";
    default:
      return status;
  }
}
