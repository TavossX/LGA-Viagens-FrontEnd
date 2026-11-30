import { Center, Spinner } from '@chakra-ui/react';
import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

export default function ProtectedRoute() {
  const location = useLocation();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const status = useAuthStore((state) => state.status);
  const loadSession = useAuthStore((state) => state.loadSession);

  useEffect(() => {
    if (token && status === 'idle') {
      void loadSession();
    }
  }, [token, status, loadSession]);

  const redirect = `${location.pathname}${location.search}`;

  if (!token || status === 'unauthenticated') {
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (status === 'idle' || status === 'loading' || !user) {
    return (
      <Center h="100vh">
        <Spinner
          thickness="4px"
          speed="0.65s"
          emptyColor="gray.200"
          color="brand.500"
          size="xl"
        />
      </Center>
    );
  }

  return <Outlet />;
}
