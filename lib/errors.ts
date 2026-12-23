/** The server's explanation for a failed request, or the fallback. */
export function errorMessage(error: unknown, fallback: string): string {
  const message = (error as { response?: { data?: { message?: string | string[] } } })
    ?.response?.data?.message;
  return (Array.isArray(message) ? message.join(". ") : message) || fallback;
}
