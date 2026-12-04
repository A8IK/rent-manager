import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBDT(n: number) {
  if (Number.isNaN(n) || n === null || n === undefined) return "৳0";
  return "৳" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function monthName(m: number) {
  return [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ][m - 1];
}

export function monthYearLabel(month: number, year: number) {
  return `${monthName(month)} ${year}`;
}
