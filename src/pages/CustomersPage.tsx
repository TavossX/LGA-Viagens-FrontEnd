import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  HStack,
  Icon,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Skeleton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Textarea,
  Th,
  Thead,
  Tooltip,
  Tr,
  useToast,
} from '@chakra-ui/react';
import {
  ChevronLeft,
  ChevronRight,
  FilterX,
  MessageCircle,
  Plus,
  Search,
  UserCheck,
  UserX,
  Edit,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCustomers, createCustomer, updateCustomer, activateCustomer, deactivateCustomer } from '../api/customers';
import type { CustomerSummary, PagedResult, CustomerCreateDto, CustomerUpdateDto } from '../api/types';
import PageHeader from '../components/PageHeader';
import { getApiErrorMessage } from '../utils/apiError';
import { formatDate, formatDocument, formatPhone } from '../utils/format';

const PAGE_SIZE = 10;

const documentTypeOptions = [
  { value: 'Cpf', label: 'CPF' },
  { value: 'Cnpj', label: 'CNPJ' },
  { value: 'Passport', label: 'Passaporte' },
  { value: 'Other', label: 'Outro' },
];

function normalizeWhatsAppNumber(phone: string | null): string | null {
  if (!phone) {
    return null;
  }

  let digits = phone.replace(/\D/g, '');

  if (digits.startsWith('55') && digits.length > 11) {
    digits = digits.slice(2);
  }

  if (digits.length !== 10 && digits.length !== 11) {
    return null;
  }

  return `55${digits}`;
}

function openWhatsApp(customer: CustomerSummary, number: string) {
  const firstName = customer.fullName.trim().split(/\s+/)[0] ?? 'cliente';
  const message = `Olá ${firstName}, tudo bem? Aqui é da equipe LGA Viagens! Vimos o seu cadastro em nosso aplicativo e gostaríamos de saber como podemos ajudar a planejar a sua próxima viagem.`;

  window.open(
    `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener,noreferrer',
  );
}

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PagedResult<CustomerSummary> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerSummary | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  interface CustomerFormData {
    fullName: string;
    email: string;
    phone: string;
    document: string;
    documentType: 'Cpf' | 'Cnpj' | 'Passport' | 'Other' | '';
    birthDate: string | undefined;
    notes: string;
  }

  const [formData, setFormData] = useState<CustomerFormData>({
    fullName: '',
    email: '',
    phone: '',
    document: '',
    documentType: '',
    birthDate: undefined,
    notes: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getCustomers(
          { search, page, pageSize: PAGE_SIZE },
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
  }, [search, page, reloadKey]);

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch('');
    setPage(1);
  }

  function openCreateModal() {
    setEditingCustomer(null);
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      document: '',
      documentType: '',
      birthDate: undefined,
      notes: '',
    });
    setFormError(null);
    setIsModalOpen(true);
  }

  function openEditModal(customer: CustomerSummary) {
    setEditingCustomer(customer);
    setFormData({
      fullName: customer.fullName,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      document: customer.document ?? '',
      documentType: customer.documentType ?? '',
      birthDate: undefined,
      notes: '',
    });
    setFormError(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCustomer(null);
    setFormError(null);
  }

  async function handleSubmit() {
    if (!formData.fullName.trim()) {
      setFormError('O nome do cliente é obrigatório.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      if (editingCustomer) {
        await updateCustomer(editingCustomer.id, formData as CustomerUpdateDto);
        toast({ title: 'Cliente atualizado com sucesso', status: 'success', duration: 3000, isClosable: true });
      } else {
        await createCustomer(formData as CustomerCreateDto);
        toast({ title: 'Cliente criado com sucesso', status: 'success', duration: 3000, isClosable: true });
      }
      closeModal();
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(customer: CustomerSummary) {
    try {
      if (customer.isActive) {
        await deactivateCustomer(customer.id);
        toast({ title: 'Cliente desativado', status: 'success', duration: 3000, isClosable: true });
      } else {
        await activateCustomer(customer.id);
        toast({ title: 'Cliente ativado', status: 'success', duration: 3000, isClosable: true });
      }
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({ title: 'Erro ao alterar status', description: getApiErrorMessage(requestError), status: 'error', duration: 5000, isClosable: true });
    }
  }

  return (
    <Box>
      <PageHeader
        title="Clientes"
        description="Consulte os clientes cadastrados e fale diretamente pelo WhatsApp."
        action={
          <Button colorScheme="brand" leftIcon={<Plus size={16} />} onClick={openCreateModal}>
            Novo Cliente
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
            minW={{ base: 'full', md: '420px' }}
            maxW={{ base: 'full', md: '420px' }}
            flex={{ base: '1 1 100%', md: '0 1 420px' }}
          >
            <InputLeftElement pointerEvents="none">
              <Icon as={Search} color="neutral.400" />
            </InputLeftElement>
            <Input
              placeholder="Buscar por nome, e-mail, CPF ou telefone"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
          </InputGroup>

          <Button
            leftIcon={<FilterX size={16} />}
            variant="outline"
            onClick={clearFilters}
            isDisabled={!search}
          >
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
                <Th>Cliente</Th>
                <Th>CPF</Th>
                <Th>Telefone</Th>
                <Th isNumeric>Reservas</Th>
                <Th>Status</Th>
                <Th>Cadastro</Th>
                <Th>WhatsApp</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, rowIndex) => (
                  <Tr key={rowIndex}>
                    {Array.from({ length: 7 }).map((__, cellIndex) => (
                      <Td key={cellIndex}>
                        <Skeleton height="20px" />
                      </Td>
                    ))}
                  </Tr>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((customer) => {
                  const whatsappNumber = normalizeWhatsAppNumber(customer.phone);

                  return (
                    <Tr key={customer.id} _hover={{ bg: 'brand.50' }}>
                      <Td>
                        <Text fontWeight="semibold">{customer.fullName}</Text>
                        <Text fontSize="xs" color="neutral.500">
                          {customer.email ?? 'Sem e-mail'}
                        </Text>
                      </Td>
                      <Td fontFamily="mono" fontSize="xs">
                        {formatDocument(customer.document)}
                      </Td>
                      <Td>{formatPhone(customer.phone)}</Td>
                      <Td isNumeric fontWeight="semibold">
                        {customer.reservationsCount}
                      </Td>
                      <Td>
                        <Badge
                          colorScheme={customer.isActive ? 'green' : 'gray'}
                          variant="subtle"
                        >
                          {customer.isActive ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </Td>
                      <Td fontSize="sm">{formatDate(customer.createdAt)}</Td>
                      <Td>
                        <Tooltip
                          label={
                            whatsappNumber
                              ? 'Abrir conversa no WhatsApp'
                              : 'Cliente sem telefone válido'
                          }
                          hasArrow
                        >
                          <Button
                            size="xs"
                            colorScheme="green"
                            variant="outline"
                            leftIcon={<MessageCircle size={14} />}
                            isDisabled={!whatsappNumber}
                            onClick={() => {
                              if (whatsappNumber) {
                                openWhatsApp(customer, whatsappNumber);
                              }
                            }}
                          >
                            WhatsApp
                          </Button>
                        </Tooltip>
                      </Td>
                      <Td>
                        <HStack spacing={1}>
                          <IconButton
                            aria-label="Editar"
                            icon={<Edit size={16} />}
                            size="xs"
                            variant="ghost"
                            colorScheme="gray"
                            onClick={() => openEditModal(customer)}
                          />
                          <IconButton
                            aria-label={customer.isActive ? 'Desativar' : 'Ativar'}
                            icon={customer.isActive ? <UserX size={16} /> : <UserCheck size={16} />}
                            size="xs"
                            variant="ghost"
                            colorScheme={customer.isActive ? 'red' : 'green'}
                            onClick={() => handleToggleActive(customer)}
                          />
                        </HStack>
                      </Td>
                    </Tr>
                  );
                })
              ) : (
                <Tr>
                  <Td colSpan={8} py={10} textAlign="center">
                    <Text color="neutral.500">
                      Nenhum cliente encontrado com os filtros atuais.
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
            {data ? `${data.totalItems} cliente(s) encontrado(s)` : 'Carregando...'}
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

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingCustomer ? 'Editar Cliente' : 'Novo Cliente'}</ModalHeader>
          <ModalBody>
            {formError && (
              <Alert status="error" mb={4}>
                <AlertIcon />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              <Flex direction="column" gap={4}>
                <FormControl isInvalid={!formData.fullName} isRequired>
                  <FormLabel>Nome Completo</FormLabel>
                  <Input
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nome completo do cliente"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>E-mail</FormLabel>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="cliente@email.com"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Telefone</FormLabel>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(11) 99999-9999"
                  />
                </FormControl>

                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <FormControl>
                    <FormLabel>Documento</FormLabel>
                    <Input
                      value={formData.document}
                      onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                      placeholder="CPF ou CNPJ"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Tipo de Documento</FormLabel>
                    <Select
                      value={formData.documentType}
                      onChange={(e) => setFormData({ ...formData, documentType: e.target.value as CustomerFormData['documentType'] })}
                    >
                      <option value="">Selecione</option>
                      {documentTypeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <FormControl>
                  <FormLabel>Observações</FormLabel>
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Observações internas"
                    rows={3}
                  />
                </FormControl>
              </Flex>
            </form>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={closeModal} isDisabled={isSaving}>
              Cancelar
            </Button>
            <Button colorScheme="brand" type="submit" form={editingCustomer ? undefined : undefined} onClick={handleSubmit} isLoading={isSaving}>
              {editingCustomer ? 'Salvar Alterações' : 'Criar Cliente'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
