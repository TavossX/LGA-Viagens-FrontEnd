import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuDivider,
  MenuItem,
  MenuList,
  Select,
  Skeleton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useToast,
} from '@chakra-ui/react';
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit,
  Eye,
  FilterX,
  MoreVertical,
  Plus,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  changeTravelPackageStatus,
  deleteTravelPackage,
  duplicateTravelPackage,
  getTravelPackages,
} from '../api/packages';
import type { PackageStatus, PagedResult, TravelPackageSummary } from '../api/types';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { getApiErrorMessage } from '../utils/apiError';
import { formatCurrency, formatPeriod } from '../utils/format';

const PAGE_SIZE = 10;

const statusOptions: Array<{ value: PackageStatus | ''; label: string }> = [
  { value: '', label: 'Todos os status' },
  { value: 'Draft', label: 'Rascunho' },
  { value: 'Published', label: 'Publicado' },
  { value: 'SoldOut', label: 'Esgotado' },
  { value: 'Cancelled', label: 'Cancelado' },
  { value: 'Archived', label: 'Arquivado' },
];

export default function PackagesPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [destination, setDestination] = useState('');
  const [status, setStatus] = useState<PackageStatus | ''>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedResult<TravelPackageSummary> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getTravelPackages(
          { search, destination, status, page, pageSize: PAGE_SIZE },
          controller.signal,
        );
        setData(result);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(getApiErrorMessage(requestError));
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [search, destination, status, page, reloadKey]);

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function updateDestination(value: string) {
    setDestination(value);
    setPage(1);
  }

  function updateStatus(value: PackageStatus | '') {
    setStatus(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch('');
    setDestination('');
    setStatus('');
    setPage(1);
  }

  async function handleStatusChange(packageId: string, newStatus: PackageStatus) {
    setActionId(packageId);

    try {
      await changeTravelPackageStatus(packageId, newStatus);
      toast({
        title: 'Status atualizado com sucesso',
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({
        title: 'Não foi possível atualizar o status',
        description: getApiErrorMessage(requestError),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(packageId: string, title: string) {
    const confirmed = window.confirm(
      `Excluir o pacote "${title}"? Ele deixará de aparecer na listagem.`,
    );

    if (!confirmed) {
      return;
    }

    setActionId(packageId);

    try {
      await deleteTravelPackage(packageId);
      toast({
        title: 'Pacote excluído com sucesso',
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({
        title: 'Não foi possível excluir o pacote',
        description: getApiErrorMessage(requestError),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleDuplicate(pkg: TravelPackageSummary) {
    const newCode = window.prompt('Código do novo pacote:', `${pkg.code}-COPY`);
    if (!newCode) return;

    const newTitle = window.prompt('Título do novo pacote:', `${pkg.title} (Cópia)`);
    if (!newTitle) return;

    const newStartDate = window.prompt('Data de início (YYYY-MM-DD):', pkg.startDate);
    if (!newStartDate) return;

    const newEndDate = window.prompt('Data de término (YYYY-MM-DD):', pkg.endDate);
    if (!newEndDate) return;

    setActionId(pkg.id);

    try {
      await duplicateTravelPackage(pkg.id, {
        newCode: newCode.trim().toUpperCase(),
        newTitle: newTitle.trim(),
        newStartDate,
        newEndDate,
      });
      toast({
        title: 'Pacote duplicado com sucesso',
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({
        title: 'Não foi possível duplicar o pacote',
        description: getApiErrorMessage(requestError),
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setActionId(null);
    }
  }

  return (
    <Box>
      <PageHeader
        title="Pacotes"
        description="Consulte, filtre e gerencie todos os pacotes cadastrados."
        action={
          <Button
            colorScheme="brand"
            leftIcon={<Plus size={16} />}
            onClick={() => navigate('/packages/new')}
          >
            Novo Pacote
          </Button>
        }
      />

      <Box
        bg="white"
        borderWidth="1px"
        borderColor="neutral.200"
        borderRadius="xl"
        shadow="sm"
        overflow="hidden"
      >
        <Flex
          p={4}
          gap={3}
          wrap="wrap"
          align="center"
          borderBottomWidth="1px"
          borderColor="neutral.100"
        >
          <InputGroup
            minW={{ base: 'full', md: '360px' }}
            maxW={{ base: 'full', md: '360px' }}
            flex={{ base: '1 1 100%', md: '0 1 360px' }}
          >
            <InputLeftElement pointerEvents="none">
              <Icon as={Search} color="neutral.400" />
            </InputLeftElement>
            <Input
              placeholder="Buscar título, código ou destino"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
          </InputGroup>

          <Input
            placeholder="Destino"
            value={destination}
            onChange={(event) => updateDestination(event.target.value)}
            maxW={{ base: 'full', md: '220px' }}
            flex={{ base: '1 1 100%', md: '0 1 220px' }}
          />

          <Select
            value={status}
            onChange={(event) => updateStatus(event.target.value as PackageStatus | '')}
            maxW={{ base: 'full', md: '200px' }}
            flex={{ base: '1 1 100%', md: '0 1 200px' }}
          >
            {statusOptions.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Button leftIcon={<FilterX size={16} />} variant="outline" onClick={clearFilters}>
            Limpar
          </Button>
        </Flex>

        {error && (
          <Alert status="error" m={4} borderRadius="lg">
            <AlertIcon />
            <AlertDescription flex="1">{error}</AlertDescription>
            <Button size="sm" ml={3} onClick={() => setReloadKey((key) => key + 1)}>
              Tentar novamente
            </Button>
          </Alert>
        )}

        <TableContainer>
          <Table variant="simple" size="md">
            <Thead bg="neutral.50">
              <Tr>
                <Th>Código</Th>
                <Th>Pacote</Th>
                <Th>Destino</Th>
                <Th>Período</Th>
                <Th isNumeric>Preço base</Th>
                <Th>Status</Th>
                <Th isNumeric>Itens</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <Tr key={rowIndex}>
                    {Array.from({ length: 8 }).map((__, cellIndex) => (
                      <Td key={cellIndex}>
                        <Skeleton height="20px" />
                      </Td>
                    ))}
                  </Tr>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((travelPackage) => (
                  <Tr key={travelPackage.id} _hover={{ bg: 'brand.50' }}>
                    <Td fontFamily="mono" fontSize="xs">
                      {travelPackage.code}
                    </Td>
                    <Td>
                      <Text fontWeight="semibold">{travelPackage.title}</Text>
                      <Text fontSize="xs" color="neutral.500">
                        {travelPackage.slug}
                      </Text>
                    </Td>
                    <Td>
                      <Text>{travelPackage.destination}</Text>
                      <Text fontSize="xs" color="neutral.500">
                        {travelPackage.country}
                      </Text>
                    </Td>
                    <Td fontSize="sm">
                      {formatPeriod(travelPackage.startDate, travelPackage.endDate)}
                    </Td>
                    <Td isNumeric fontWeight="semibold">
                      {formatCurrency(travelPackage.basePrice, travelPackage.currency)}
                    </Td>
                    <Td>
                      <StatusBadge status={travelPackage.status} />
                    </Td>
                    <Td isNumeric>{travelPackage.itemsCount}</Td>
                    <Td>
                      <HStack spacing={1}>
                        <IconButton
                          aria-label="Visualizar"
                          icon={<Eye size={16} />}
                          size="xs"
                          variant="ghost"
                          colorScheme="brand"
                          onClick={() =>
                            window.open(
                              `/packages/${travelPackage.id}/edit`,
                              '_blank',
                              'noopener,noreferrer',
                            )
                          }
                        />
                        <IconButton
                          aria-label="Editar"
                          icon={<Edit size={16} />}
                          size="xs"
                          variant="ghost"
                          colorScheme="gray"
                          onClick={() => navigate(`/packages/${travelPackage.id}/edit`)}
                        />
                        <Menu placement="bottom-end">
                          <MenuButton
                            as={IconButton}
                            aria-label="Mais ações"
                            icon={<MoreVertical size={16} />}
                            size="xs"
                            variant="ghost"
                            isDisabled={actionId === travelPackage.id}
                          />
                          <MenuList>
                            {travelPackage.status !== 'Published' && (
                              <MenuItem
                                icon={<Send size={14} />}
                                onClick={() =>
                                  handleStatusChange(travelPackage.id, 'Published')
                                }
                              >
                                Publicar
                              </MenuItem>
                            )}
                            {travelPackage.status !== 'Draft' && (
                              <MenuItem
                                icon={<Edit size={14} />}
                                onClick={() => handleStatusChange(travelPackage.id, 'Draft')}
                              >
                                Mover para rascunho
                              </MenuItem>
                            )}
                            {travelPackage.status !== 'SoldOut' && (
                              <MenuItem
                                icon={<Archive size={14} />}
                                onClick={() =>
                                  handleStatusChange(travelPackage.id, 'SoldOut')
                                }
                              >
                                Marcar como esgotado
                              </MenuItem>
                            )}
                            {travelPackage.status !== 'Cancelled' && (
                              <MenuItem
                                icon={<Archive size={14} />}
                                onClick={() =>
                                  handleStatusChange(travelPackage.id, 'Cancelled')
                                }
                              >
                                Cancelar
                              </MenuItem>
                            )}
                            {travelPackage.status !== 'Archived' && (
                              <MenuItem
                                icon={<Archive size={14} />}
                                onClick={() =>
                                  handleStatusChange(travelPackage.id, 'Archived')
                                }
                              >
                                Arquivar
                              </MenuItem>
                            )}
                            <MenuDivider />
                            <MenuItem
                              icon={<Trash2 size={14} />}
                              color="red.500"
                              onClick={() => handleDelete(travelPackage.id, travelPackage.title)}
                            >
                              Excluir
                            </MenuItem>
                            <MenuItem
                              icon={<Copy size={14} />}
                              onClick={() => handleDuplicate(travelPackage)}
                            >
                              Duplicar
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      </HStack>
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr>
                  <Td colSpan={8} py={10} textAlign="center">
                    <Text color="neutral.500">
                      Nenhum pacote encontrado com os filtros atuais.
                    </Text>
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>

        <Flex
          px={4}
          py={3}
          align="center"
          justify="space-between"
          borderTopWidth="1px"
          borderColor="neutral.100"
          gap={4}
          wrap="wrap"
        >
          <Text fontSize="sm" color="neutral.500">
            {data ? `${data.totalItems} pacote(s) encontrado(s)` : 'Carregando...'}
          </Text>

          <HStack spacing={2}>
            <IconButton
              aria-label="Página anterior"
              icon={<ChevronLeft size={18} />}
              size="sm"
              variant="outline"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              isDisabled={!data || data.page <= 1 || isLoading}
            />
            <Text fontSize="sm" color="neutral.600" minW="100px" textAlign="center">
              Página {data?.page ?? page} de {Math.max(data?.totalPages ?? 1, 1)}
            </Text>
            <IconButton
              aria-label="Próxima página"
              icon={<ChevronRight size={18} />}
              size="sm"
              variant="outline"
              onClick={() => setPage((current) => current + 1)}
              isDisabled={!data || data.page >= data.totalPages || isLoading}
            />
          </HStack>
        </Flex>
      </Box>
    </Box>
  );
}
