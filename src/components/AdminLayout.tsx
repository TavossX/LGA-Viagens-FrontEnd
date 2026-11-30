import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerOverlay,
  Flex,
  HStack,
  Heading,
  Icon,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Spacer,
  Text,
  VStack,
  useDisclosure,
} from '@chakra-ui/react';
import {
  ChevronDown,
  Copy,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Package,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

interface NavigationItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

const navigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Clientes', to: '/customers', icon: Users },
  { label: 'Pacotes', to: '/packages', icon: Package },
  { label: 'Modelos de Passeio', to: '/tour-templates', icon: Copy },
];

const currentYear = new Date().getFullYear();

function getPageTitle(pathname: string): string {
  if (pathname === '/') {
    return 'Dashboard';
  }

  if (pathname === '/customers') {
    return 'Clientes';
  }

  if (pathname === '/packages') {
    return 'Pacotes';
  }

  if (pathname === '/packages/new') {
    return 'Novo pacote';
  }

  if (pathname.startsWith('/packages/') && pathname.endsWith('/edit')) {
    return 'Editar pacote';
  }

  if (pathname === '/tour-templates') {
    return 'Modelos de Passeio';
  }

  return 'Painel administrativo';
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Flex
      direction="column"
      h="full"
      w={{ base: 'full', lg: '280px' }}
      flexShrink={0}
      bg="brand.950"
      color="white"
      position="relative"
      overflow="hidden"
    >
      <Flex align="center" px={6} h="88px" position="relative" borderBottomWidth="1px" borderColor="whiteAlpha.200">
        <Image
          src="/branding/lga-logo-horizontal-white.png"
          alt="LGA Viagens"
          h={9}
          w="auto"
        />
      </Flex>

      <Box px={4} pt={6} pb={2} position="relative">
        <Text fontSize="xs" fontWeight="bold" color="whiteAlpha.700">
          NAVEGAÇÃO
        </Text>
      </Box>

      <VStack align="stretch" spacing={1.5} px={3} flex="1" position="relative">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            style={{ textDecoration: 'none' }}
          >
            {({ isActive }) => (
              <HStack
                spacing={3}
                px={4}
                py={3}
                borderRadius="xl"
                bg={isActive ? 'brand.500' : 'transparent'}
                color={isActive ? 'white' : 'whiteAlpha.800'}
                _hover={{
                  bg: isActive ? 'brand.500' : 'whiteAlpha.100',
                  color: 'white',
                }}
                transition="all 0.2s ease"
              >
                <Icon as={item.icon} boxSize={5} />
                <Text fontSize="sm" fontWeight={isActive ? 'semibold' : 'medium'}>
                  {item.label}
                </Text>
                {isActive && <Box ml="auto" boxSize={1.5} borderRadius="full" bg="white" />}
              </HStack>
            )}
          </NavLink>
        ))}
      </VStack>

      <Box p={4} position="relative">
        <Box
          bg="whiteAlpha.100"
          borderWidth="1px"
          borderColor="whiteAlpha.200"
          borderRadius="xl"
          p={4}
          mb={4}
        >
          <Text fontSize="sm" fontWeight="semibold" color="white">
            LGA Viagens
          </Text>
          <Text fontSize="xs" color="whiteAlpha.600" mt={1}>
            Painel administrativo v0.1
          </Text>
        </Box>
        <Divider borderColor="whiteAlpha.200" my={4} />
        <VStack align="stretch" spacing={2} fontSize="xs">
          <a
            href="/legal/politica-de-privacidade.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'rgba(255, 255, 255, 0.8)',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
          >
            Política de Privacidade
          </a>
          <a
            href="/legal/termos-de-uso.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'rgba(255, 255, 255, 0.8)',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
          >
            Termos de Uso
          </a>
          <a
            href="/legal/politica-de-cookies.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'rgba(255, 255, 255, 0.8)',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
          >
            Cookies
          </a>
          <a
            href="/legal/reembolso.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'rgba(255, 255, 255, 0.8)',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
          >
            Cancelamento e Reembolso
          </a>
          <a
            href="/legal/acessibilidade.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: 'rgba(255, 255, 255, 0.8)',
              textDecoration: 'none',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)')}
          >
            Acessibilidade
          </a>
        </VStack>
        <Text fontSize="xs" color="whiteAlpha.700">
          © {currentYear} LGA Viagens
        </Text>
      </Box>
    </Flex>
  );
}

export default function AdminLayout() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <Flex minH="100vh" bg="neutral.50">
      <Box display={{ base: 'none', lg: 'block' }} position="sticky" top={0} h="100vh">
        <SidebarContent />
      </Box>

      <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
        <DrawerOverlay />
        <DrawerContent bg="brand.950" p={0}>
          <DrawerBody p={0}>
            <SidebarContent onNavigate={onClose} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <Flex direction="column" flex="1" minW={0}>
        <Flex
          as="header"
          align="center"
          h="76px"
          px={{ base: 4, md: 6, lg: 8 }}
          bg="rgba(255, 255, 255, 0.92)"
          backdropFilter="saturate(180%) blur(12px)"
          borderBottomWidth="1px"
          borderColor="neutral.200"
          position="sticky"
          top={0}
          zIndex="docked"
          boxShadow="xs"
        >
          <IconButton
            aria-label="Abrir menu"
            icon={<MenuIcon size={20} />}
            variant="ghost"
            display={{ base: 'inline-flex', lg: 'none' }}
            onClick={onOpen}
            mr={2}
          />

          <Image
            display={{ base: 'block', lg: 'none' }}
            src="/branding/lga-logo-horizontal-blue.png"
            alt="LGA Viagens"
            h={7}
            w="auto"
            mr={3}
          />

          <HStack spacing={3} display={{ base: 'none', sm: 'flex' }}>
            <Image src="/branding/lga-mark-blue.png" alt="" boxSize={9} />
            <Box>
              <Text fontSize="xs" color="brand.600" fontWeight="bold">
                ADMINISTRAÇÃO
              </Text>
              <Heading size="sm" color="neutral.900">
                {title}
              </Heading>
            </Box>
          </HStack>

          <Spacer />

          <Menu>
            <MenuButton
              as={Button}
              variant="ghost"
              px={2}
              h="auto"
              py={2}
              borderRadius="xl"
              _hover={{ bg: 'brand.50' }}
            >
              <HStack spacing={3}>
                <Avatar
                  size="sm"
                  name={user?.name ?? 'Staff'}
                  bg="brand.500"
                  color="white"
                />
                <Box textAlign="left" display={{ base: 'none', md: 'block' }}>
                  <Text fontSize="sm" fontWeight="semibold" lineHeight="1.1" color="neutral.800">
                    {user?.name ?? 'Usuário'}
                  </Text>
                  <Text fontSize="xs" color="neutral.500" lineHeight="1.2">
                    {user?.role ?? 'Staff'}
                  </Text>
                </Box>
                <Icon as={ChevronDown} boxSize={4} color="neutral.400" />
              </HStack>
            </MenuButton>
            <MenuList>
              <Box px={3} py={2}>
                <Text fontSize="sm" fontWeight="semibold">
                  {user?.name}
                </Text>
                <Text fontSize="xs" color="neutral.500">
                  {user?.email}
                </Text>
              </Box>
              <MenuDivider />
              <MenuItem icon={<LogOut size={16} />} color="red.500" onClick={handleLogout}>
                Sair
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>

        <Box as="main" id="main-content" flex="1" p={{ base: 4, md: 6, lg: 8 }} overflowY="auto" bg="neutral.50">
          <Box w="full" maxW="1600px" mx="auto">
            <Outlet />
          </Box>
        </Box>
      </Flex>
    </Flex>
  );
}
