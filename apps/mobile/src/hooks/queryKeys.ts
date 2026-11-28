// The names under which TanStack Query caches what the API returned. They are
// kept together so the code that reads some data and the code that later marks
// it as outdated cannot drift apart.
export const parkingRequestKeys = {
  /** Prefix of every key below: marks the list and all details at once. */
  all: ['parking-requests'] as const,
  list: ['parking-requests', 'list'] as const,
  detail: (id: string) => ['parking-requests', 'detail', id] as const,
};
