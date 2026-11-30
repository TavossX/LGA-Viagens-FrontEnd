import {
  Alert,
  AlertDescription,
  AlertIcon,
  Badge,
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
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Grid,
  Textarea,
  Switch,
} from '@chakra-ui/react';
import {
  ChevronLeft,
  ChevronRight,
  FilterX,
  Plus,
  Search,
  Edit,
  Trash2,
  MoreVertical,
  UserCheck,
  UserX,
  Copy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getTourTemplates, createTourTemplate, updateTourTemplate, deleteTourTemplate, activateTourTemplate, deactivateTourTemplate } from '../api/tourTemplates';
import type { TourTemplateDto } from '../api/types';
import { ItemType } from '../types/enums';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { getApiErrorMessage } from '../utils/apiError';

const itemTypeOptions: { value: ItemType; label: string }[] = [
  { value: 'Flight', label: 'Voo' },
  { value: 'Hotel', label: 'Hospedagem' },
  { value: 'Transfer', label: 'Traslado' },
  { value: 'Tour', label: 'Passeio' },
  { value: 'Insurance', label: 'Seguro' },
  { value: 'Cruise', label: 'Cruzeiro' },
  { value: 'CarRental', label: 'Aluguel de carro' },
  { value: 'Other', label: 'Outro' },
];

const tourTemplateSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório').max(200),
  description: z.string().optional(),
  type: z.enum(['Flight', 'Hotel', 'Transfer', 'Tour', 'Insurance', 'Cruise', 'CarRental', 'Other']),
  whatToBring: z.string().optional(),
  meetingPoint: z.string().optional(),
  duration: z.string().optional(),
  difficulty: z.string().optional(),
  imagesJson: z.string().optional(),
  defaultPrice: z.number().nullable().optional(),
  currency: z.string().max(3).optional(),
  sortOrder: z.coerce.number().int().min(0),
  isActive: z.boolean(),
});

type TourTemplateFormValues = z.infer<typeof tourTemplateSchema>;

const defaultValues: TourTemplateFormValues = {
  title: '',
  description: '',
  type: 'Tour',
  whatToBring: '',
  meetingPoint: '',
  duration: '',
  difficulty: '',
  imagesJson: '',
  defaultPrice: null,
  currency: 'BRL',
  sortOrder: 0,
  isActive: true,
};

const PAGE_SIZE = 20;

export default function TourTemplatesPage() {
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [type, setType] = useState<ItemType | ''>('');
  const [isActive, setIsActive] = useState<'true' | 'false' | ''>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: TourTemplateDto[]; totalItems: number; page: number; totalPages: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TourTemplateDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TourTemplateFormValues>({
    resolver: zodResolver(tourTemplateSchema),
    defaultValues,
  });

  useEffect(() => {
    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getTourTemplates(
          { search, type: type || undefined, isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined, page, pageSize: PAGE_SIZE },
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
  }, [search, type, isActive, page, reloadKey]);

  function updateSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function clearFilters() {
    setSearch('');
    setType('');
    setIsActive('');
    setPage(1);
  }

  function openCreateModal() {
    setEditingTemplate(null);
    reset(defaultValues);
    setIsModalOpen(true);
  }

  function openEditModal(template: TourTemplateDto) {
    setEditingTemplate(template);
    reset({
      title: template.title,
      description: template.description ?? '',
      type: template.type,
      whatToBring: template.whatToBring ?? '',
      meetingPoint: template.meetingPoint ?? '',
      duration: template.duration ?? '',
      difficulty: template.difficulty ?? '',
      imagesJson: template.imagesJson ?? '',
      defaultPrice: template.defaultPrice ?? null,
      currency: template.currency ?? 'BRL',
      sortOrder: template.sortOrder,
      isActive: template.isActive,
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingTemplate(null);
  }

  async function onSubmit(values: TourTemplateFormValues) {
    setIsSaving(true);

    try {
      if (editingTemplate) {
        await updateTourTemplate(editingTemplate.id, {
          title: values.title,
          description: values.description,
          type: values.type,
          whatToBring: values.whatToBring,
          meetingPoint: values.meetingPoint,
          duration: values.duration,
          difficulty: values.difficulty,
          imagesJson: values.imagesJson,
          defaultPrice: values.defaultPrice,
          currency: values.currency,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        toast({ title: 'Modelo atualizado com sucesso', status: 'success', duration: 3000, isClosable: true });
      } else {
        await createTourTemplate({
          title: values.title,
          description: values.description,
          type: values.type,
          whatToBring: values.whatToBring,
          meetingPoint: values.meetingPoint,
          duration: values.duration,
          difficulty: values.difficulty,
          imagesJson: values.imagesJson,
          defaultPrice: values.defaultPrice,
          currency: values.currency,
          sortOrder: values.sortOrder,
        });
        toast({ title: 'Modelo criado com sucesso', status: 'success', duration: 3000, isClosable: true });
      }
      closeModal();
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({ title: 'Erro ao salvar', description: getApiErrorMessage(requestError), status: 'error', duration: 5000, isClosable: true });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(template: TourTemplateDto) {
    try {
      if (template.isActive) {
        await deactivateTourTemplate(template.id);
        toast({ title: 'Modelo desativado', status: 'success', duration: 3000, isClosable: true });
      } else {
        await activateTourTemplate(template.id);
        toast({ title: 'Modelo ativado', status: 'success', duration: 3000, isClosable: true });
      }
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({ title: 'Erro ao alterar status', description: getApiErrorMessage(requestError), status: 'error', duration: 5000, isClosable: true });
    }
  }

  async function handleDelete(template: TourTemplateDto) {
    const confirmed = window.confirm(`Excluir o modelo "${template.title}"?`);
    if (!confirmed) return;

    setActionId(template.id);

    try {
      await deleteTourTemplate(template.id);
      toast({ title: 'Modelo excluído com sucesso', status: 'success', duration: 2500, isClosable: true });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({ title: 'Erro ao excluir', description: getApiErrorMessage(requestError), status: 'error', duration: 5000, isClosable: true });
    } finally {
      setActionId(null);
    }
  }

  async function handleDuplicate(template: TourTemplateDto) {
    const newTitle = window.prompt('Título do novo modelo:', `${template.title} (Cópia)`);
    if (!newTitle) return;

    try {
      await createTourTemplate({
        title: newTitle.trim(),
        description: template.description,
        type: template.type,
        whatToBring: template.whatToBring,
        meetingPoint: template.meetingPoint,
        duration: template.duration,
        difficulty: template.difficulty,
        imagesJson: template.imagesJson,
        defaultPrice: template.defaultPrice,
        currency: template.currency,
        sortOrder: template.sortOrder,
      });
      toast({ title: 'Modelo duplicado com sucesso', status: 'success', duration: 2500, isClosable: true });
      setReloadKey((key) => key + 1);
    } catch (requestError) {
      toast({ title: 'Erro ao duplicar', description: getApiErrorMessage(requestError), status: 'error', duration: 5000, isClosable: true });
    }
  }

  return (
    <Box>
      <PageHeader
        title="Modelos de Passeio"
        description="Gerencie modelos reutilizáveis de passeios para economizar tempo no cadastro de viagens."
        action={
          <Button colorScheme="brand" leftIcon={<Plus size={16} />} onClick={openCreateModal}>
            Novo Modelo
          </Button>
        }
      />

      <Box bg="white" borderWidth="1px" borderColor="neutral.200" borderRadius="xl" shadow="sm" overflow="hidden">
        <Flex p={4} gap={3} wrap="wrap" align="center" borderBottomWidth="1px" borderColor="neutral.100">
          <InputGroup minW={{ base: 'full', md: '360px' }} maxW={{ base: 'full', md: '360px' }} flex={{ base: '1 1 100%', md: '0 1 360px' }}>
            <InputLeftElement pointerEvents="none"><Icon as={Search} color="neutral.400" /></InputLeftElement>
            <Input placeholder="Buscar por título ou descrição" value={search} onChange={(e) => updateSearch(e.target.value)} />
          </InputGroup>

          <Select value={type} onChange={(e) => setType(e.target.value as ItemType | '')} maxW={{ base: 'full', md: '200px' }} flex={{ base: '1 1 100%', md: '0 1 200px' }}>
            <option value="">Todos os tipos</option>
            {itemTypeOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </Select>

          <Select value={isActive} onChange={(e) => setIsActive(e.target.value as 'true' | 'false' | '')} maxW={{ base: 'full', md: '160px' }} flex={{ base: '1 1 100%', md: '0 1 160px' }}>
            <option value="">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </Select>

          <Button leftIcon={<FilterX size={16} />} variant="outline" onClick={clearFilters}>Limpar</Button>
        </Flex>

        {error && <Alert status="error" m={4} borderRadius="lg"><AlertIcon /><AlertDescription flex="1">{error}</AlertDescription><Button size="sm" ml={3} onClick={() => setReloadKey((k) => k + 1)}>Tentar novamente</Button></Alert>}

        <TableContainer>
          <Table variant="simple" size="md">
            <Thead bg="neutral.50">
              <Tr>
                <Th>Modelo</Th>
                <Th>Tipo</Th>
                <Th>Duração</Th>
                <Th>Dificuldade</Th>
                <Th>Preço Base</Th>
                <Th>Status</Th>
                <Th>Ordem</Th>
                <Th>Ações</Th>
              </Tr>
            </Thead>
            <Tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Tr key={i}><Td colSpan={8}><Skeleton height="20px" /></Td></Tr>
                ))
              ) : data && data.items.length > 0 ? (
                data.items.map((tmpl) => (
                  <Tr key={tmpl.id} _hover={{ bg: 'brand.50' }}>
                    <Td>
                      <Text fontWeight="semibold">{tmpl.title}</Text>
                      {tmpl.description && <Text fontSize="xs" color="neutral.500" noOfLines={1}>{tmpl.description}</Text>}
                    </Td>
                    <Td><Badge variant="subtle" colorScheme="brand">{itemTypeOptions.find(o => o.value === tmpl.type)?.label ?? tmpl.type}</Badge></Td>
                    <Td>{tmpl.duration ?? '—'}</Td>
                    <Td>{tmpl.difficulty ?? '—'}</Td>
                    <Td fontWeight="semibold">{tmpl.defaultPrice != null ? `R$ ${Number(tmpl.defaultPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` : '—'}</Td>
                    <Td><StatusBadge status={tmpl.isActive ? 'Published' : 'Draft'} /></Td>
                    <Td isNumeric>{tmpl.sortOrder}</Td>
                    <Td>
                      <HStack spacing={1}>
                        <IconButton aria-label="Editar" icon={<Edit size={16} />} size="xs" variant="ghost" colorScheme="gray" onClick={() => openEditModal(tmpl)} />
                        <IconButton aria-label={tmpl.isActive ? 'Desativar' : 'Ativar'} icon={tmpl.isActive ? <UserX size={16} /> : <UserCheck size={16} />} size="xs" variant="ghost" colorScheme={tmpl.isActive ? 'red' : 'green'} onClick={() => handleToggleActive(tmpl)} />
                        <Menu placement="bottom-end">
                          <MenuButton as={IconButton} aria-label="Mais ações" icon={<MoreVertical size={16} />} size="xs" variant="ghost" isDisabled={actionId === tmpl.id} />
                          <MenuList>
                            <MenuItem icon={<Copy size={14} />} onClick={() => handleDuplicate(tmpl)}>Duplicar</MenuItem>
                            <MenuDivider />
                            <MenuItem icon={<Trash2 size={14} />} color="red.500" onClick={() => handleDelete(tmpl)}>Excluir</MenuItem>
                          </MenuList>
                        </Menu>
                      </HStack>
                    </Td>
                  </Tr>
                ))
              ) : (
                <Tr><Td colSpan={8} py={10} textAlign="center"><Text color="neutral.500">Nenhum modelo encontrado.</Text></Td></Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>

        <Flex px={4} py={3} align="center" justify="space-between" borderTopWidth="1px" borderColor="neutral.100" gap={4} wrap="wrap">
          <Text fontSize="sm" color="neutral.500">{data ? `${data.totalItems} modelo(s)` : 'Carregando...'}</Text>
          <HStack spacing={2}>
            <IconButton aria-label="Página anterior" icon={<ChevronLeft size={18} />} size="sm" variant="outline" onClick={() => setPage((c) => Math.max(1, c - 1))} isDisabled={!data || data.page <= 1 || isLoading} />
            <Text fontSize="sm" color="neutral.600" minW="100px" textAlign="center">Página {data?.page ?? page} de {Math.max(data?.totalPages ?? 1, 1)}</Text>
            <IconButton aria-label="Próxima página" icon={<ChevronRight size={18} />} size="sm" variant="outline" onClick={() => setPage((c) => c + 1)} isDisabled={!data || data.page >= data.totalPages || isLoading} />
          </HStack>
        </Flex>
      </Box>

      <Modal isOpen={isModalOpen} onClose={closeModal} size="lg">
        <ModalOverlay /><ModalContent>
          <ModalHeader>{editingTemplate ? 'Editar Modelo' : 'Novo Modelo'}</ModalHeader>
          <ModalBody>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Flex direction="column" gap={4}>
                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <FormControl isInvalid={!!errors.title} isRequired>
                    <FormLabel>Título</FormLabel>
                    <Controller name="title" control={control} render={({ field }) => <Input {...field} placeholder="Ex: City Tour Rio de Janeiro" />} />
                    <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
                  </FormControl>
                  <FormControl isInvalid={!!errors.type} isRequired>
                    <FormLabel>Tipo</FormLabel>
                    <Controller name="type" control={control} render={({ field }) => (
                      <Select {...field}>
                        {itemTypeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                      </Select>
                    )} />
                    <FormErrorMessage>{errors.type?.message}</FormErrorMessage>
                  </FormControl>
                </Grid>

                <FormControl>
                  <FormLabel>Descrição</FormLabel>
                  <Controller name="description" control={control} render={({ field }) => <Textarea {...field} rows={3} placeholder="Descrição do passeio" />} />
                </FormControl>

                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <FormControl>
                    <FormLabel>O que Levar</FormLabel>
                    <Controller name="whatToBring" control={control} render={({ field }) => <Textarea {...field} rows={2} placeholder="Ex: Água, protetor solar, roupa confortável" />} />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Ponto de Encontro</FormLabel>
                    <Controller name="meetingPoint" control={control} render={({ field }) => <Textarea {...field} rows={2} placeholder="Ex: Lobby do hotel às 08:00" />} />
                  </FormControl>
                </Grid>

                <Grid templateColumns="repeat(4, 1fr)" gap={4}>
                  <FormControl>
                    <FormLabel>Duração</FormLabel>
                    <Controller name="duration" control={control} render={({ field }) => <Input {...field} placeholder="Ex: 4 horas" />} />
                  </FormControl>
                  <FormControl>
                    <FormLabel>Dificuldade</FormLabel>
                    <Controller name="difficulty" control={control} render={({ field }) => <Input {...field} placeholder="Ex: Fácil, Moderada, Difícil" />} />
                  </FormControl>
                  <FormControl isInvalid={!!errors.defaultPrice}>
                    <FormLabel>Preço Base</FormLabel>
                    <Controller name="defaultPrice" control={control} render={({ field }) => (
                      <Input value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? null : Number(e.target.value))} onBlur={field.onBlur} type="number" step="0.01" min={0} placeholder="0,00" />
                    )} />
                    <FormErrorMessage>{errors.defaultPrice?.message}</FormErrorMessage>
                  </FormControl>
                  <FormControl>
                    <FormLabel>Moeda</FormLabel>
                    <Controller name="currency" control={control} render={({ field }) => <Input {...field} placeholder="BRL" maxLength={3} />} />
                  </FormControl>
                </Grid>

                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <FormControl isInvalid={!!errors.sortOrder}>
                    <FormLabel>Ordem</FormLabel>
                    <Controller name="sortOrder" control={control} render={({ field }) => <Input value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))} onBlur={field.onBlur} type="number" min={0} />} />
                    <FormErrorMessage>{errors.sortOrder?.message}</FormErrorMessage>
                  </FormControl>
                  <FormControl display="flex" alignItems="center" pt={8}>
                    <FormLabel mb={0}>Ativo</FormLabel>
                    <Controller name="isActive" control={control} render={({ field }) => <Switch isChecked={Boolean(field.value)} onChange={(e) => field.onChange(e.target.checked as boolean)} />} />
                  </FormControl>
                </Grid>

                <FormControl>
                  <FormLabel>Imagens (JSON)</FormLabel>
                  <Controller name="imagesJson" control={control} render={({ field }) => <Textarea {...field} rows={2} placeholder='[{"url": "https://...", "caption": "Foto 1"}]' />} />
                </FormControl>
              </Flex>
            </form>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" onClick={closeModal} isDisabled={isSaving}>Cancelar</Button>
            <Button colorScheme="brand" type="submit" form={editingTemplate ? undefined : undefined} onClick={handleSubmit(onSubmit)} isLoading={isSaving}>{editingTemplate ? 'Salvar Alterações' : 'Criar Modelo'}</Button>
          </ModalFooter>
        </ModalContent></Modal>
    </Box>
  );
}