import {MouseEvent} from "react";
import {useAppRoute} from "@/lib/router";
import s from './mainLayout.module.css';

export default function MainLayout(props: {children: JSX.Element}) {
  const {pathname, navigate} = useAppRoute();
  const isFollowing = pathname === '/following' || pathname === '/following.html';
  const isHome = !isFollowing;

  const handleLink = (href: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };

  return (
    <div className={s.out}>
      <header className={s.topBar}>
        <div className={s.topBarInner}>
          <a href="/" className={s.brand} onClick={handleLink('/')}>
            <span className={s.brandIcon} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <rect width="24" height="24" rx="6" fill="url(#icednTopIcon)"/>
                <path
                  d="M9.6 8.3C9.6 7.5 10.45 7 11.15 7.4L16.3 10.4C17 10.8 17 11.8 16.3 12.2L11.15 15.2C10.45 15.6 9.6 15.1 9.6 14.3V8.3Z"
                  fill="#FFFFFF"
                />
                <defs>
                  <linearGradient id="icednTopIcon" x1="4" y1="0" x2="20" y2="24" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#7C8BFF"/>
                    <stop offset="100%" stopColor="#4640DE"/>
                  </linearGradient>
                </defs>
              </svg>
            </span>
            <span className={s.brandName}>ICEDN-ACG</span>
          </a>

          <nav className={s.navSwitch} aria-label="主导航">
            <a
              href="/"
              className={`${s.navPill} ${isHome ? s.navPillActive : ''}`}
              onClick={handleLink('/')}
            >
              每日放送
            </a>
            <a
              href="/following"
              className={`${s.navPill} ${isFollowing ? s.navPillActive : ''}`}
              onClick={handleLink('/following')}
            >
              我的追番
            </a>
          </nav>
        </div>
      </header>

      <div className={s.mainarea}>
        {props.children}
      </div>
    </div>
  );
}
