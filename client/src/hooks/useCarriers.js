import { useEffect, useState } from 'react';
import { getCarriers } from '../services/api.js';

let cache = null;

export function useCarriers() {
  const [carriers, setCarriers] = useState(cache ?? []);
  useEffect(() => {
    if (cache) return undefined;
    const controller = new AbortController();
    getCarriers(controller.signal)
      .then((list) => {
        cache = list;
        setCarriers(list);
      })
      .catch(() => {}); // the search still works without the list
    return () => controller.abort();
  }, []);
  return carriers;
}
