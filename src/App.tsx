import MainLayout from '@/layouts/MainLayout';
import Index from '@/pages/index';
import Following from '@/pages/following';
import {useAppRoute} from '@/lib/router';

export default function App() {
  const {pathname} = useAppRoute();
  const isFollowing = pathname === '/following' || pathname === '/following.html';

  return (
    <MainLayout>
      {isFollowing ? <Following /> : <Index />}
    </MainLayout>
  );
}
