import {useCallback, useEffect, useState} from 'react';

const NAV_EVENT = 'icedn-acg:navigate';

export interface RouteState {
  pathname: string;
  search: string;
}

function readLocation(): RouteState {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export function navigateTo(url: string) {
  window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(NAV_EVENT));
}

/** 极简原生 History 路由钩子，免去额外路由库依赖 */
export function useAppRoute() {
  const [route, setRoute] = useState<RouteState>(readLocation);

  useEffect(() => {
    const sync = () => setRoute(readLocation());
    window.addEventListener('popstate', sync);
    window.addEventListener(NAV_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAV_EVENT, sync);
    };
  }, []);

  const navigate = useCallback((url: string) => {
    navigateTo(url);
  }, []);

  return {...route, navigate};
}
