import { useState } from 'react';

export function usePullToRefresh(refetch: () => PromiseLike<unknown>) {
  const [refreshing, setRefreshing] = useState(false);
  async function refresh() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }
  return { refreshing, refresh };
}
