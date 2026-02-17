import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const PRICE_PER_SENDER_CENTS = 10; // $0.10
export const PRICE_PER_SENDER_USD = 0.1;
