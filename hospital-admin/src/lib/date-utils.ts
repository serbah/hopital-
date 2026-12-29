import { format, parseISO } from "date-fns";

export function formatDate(dateString: string) {
  if (!dateString) return "";
  try {
    return format(parseISO(dateString), "MMM dd, yyyy");
  } catch (e) {
    return dateString;
  }
}

export function formatDateTime(dateString: string) {
  if (!dateString) return "";
  try {
    return format(parseISO(dateString), "MMM dd, yyyy HH:mm");
  } catch (e) {
    return dateString;
  }
}
