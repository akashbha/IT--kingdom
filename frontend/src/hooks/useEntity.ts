import { useState, useEffect, useCallback, useRef } from 'react';

interface UseEntityOptions<T> {
  initialData?: T;
  transform?: (data: any) => T;
  sessionToken?: string;
  autoRefetchInterval?: number;
}

export function useEntity<T>(endpoint: string, options: UseEntityOptions<T> = {}) {
  const [data, setData] = useState<T | undefined>(options.initialData);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const broadcastRef = useRef<BroadcastChannel | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const headers: Record<string, string> = {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      };
      if (options.sessionToken) {
        headers['Authorization'] = `Bearer ${options.sessionToken}`;
      }

      const separator = endpoint.includes('?') ? '&' : '?';
      const url = `${endpoint}${separator}_t=${Date.now()}`;

      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      const finalData = options.transform ? options.transform(json) : json;
      setData(finalData);
    } catch (err: any) {
      console.warn(`[useEntity] Failed to fetch ${endpoint}:`, err.message);
      setError(err.message || 'Fetch failed');
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, options.sessionToken]);

  const invalidate = useCallback(() => {
    fetchData();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('itk:entity-invalidated', { detail: { endpoint } }));
      if (broadcastRef.current) {
        broadcastRef.current.postMessage({ type: 'ENTITY_INVALIDATED', endpoint, timestamp: Date.now() });
      }
    }
  }, [fetchData, endpoint]);

  useEffect(() => {
    fetchData();

    // 1. Cross-tab sync via BroadcastChannel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('itk-sync');
      broadcastRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === 'ENTITY_INVALIDATED') {
          fetchData();
        }
      };
    }

    // 2. Refetch on window focus
    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);

    // 3. Refetch on visibility change
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') fetchData();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // 4. Optional interval polling (only if specified)
    let intervalId: any = null;
    if (options.autoRefetchInterval && options.autoRefetchInterval > 0) {
      intervalId = setInterval(fetchData, options.autoRefetchInterval);
    }

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (intervalId) clearInterval(intervalId);
      if (broadcastRef.current) broadcastRef.current.close();
    };
  }, [fetchData, options.autoRefetchInterval]);

  return { data, isLoading, error, refetch: fetchData, invalidate };
}
