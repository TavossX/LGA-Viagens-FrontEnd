import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Grid,
  GridItem,
  HStack,
  Input,
  Select,
  Spinner,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { loadCityOptions, loadCountryOptions } from '../api/ibge';
import {
  createTravelPackage,
  getTravelPackageById,
  updateTravelPackage,
} from '../api/packages';
import type { PackageStatus, TravelPackageCreateDto } from '../api/types';
import Autocomplete from '../components/Autocomplete';
import CoverImageField from '../components/CoverImageField';
import CurrencyInput from '../components/CurrencyInput';
import PageHeader from '../components/PageHeader';
import { ItemType } from '../types/enums';
import { getApiErrorMessage } from '../utils/apiError';

const statusOptions: { value: PackageStatus; label: string }[] = [
  { value: 'Draft', label: 'Rascunho' },
  { value: 'Published', label: 'Publicado' },
  { value: 'SoldOut', label: 'Esgotado' },
  { value: 'Cancelled', label: 'Cancelado' },
  { value: 'Archived', label: 'Arquivado' },
];

const itemTypeOptions: { value: ItemType; label: string }[] = [
  { value: ItemType.Flight, label: 'Voo' },
  { value: ItemType.Hotel, label: 'Hospedagem' },
  { value: ItemType.Transfer, label: 'Traslado' },
  { value: ItemType.Tour, label: 'Passeio' },
  { value: ItemType.Insurance, label: 'Seguro' },
  { value: ItemType.Cruise, label: 'Cruzeiro' },
  { value: ItemType.CarRental, label: 'Aluguel de carro' },
  { value: ItemType.Other, label: 'Outro' },
];

const packageItemSchema = z.object({
  id: z.string().optional(),
  type: z.nativeEnum(ItemType),
  title: z
    .string()
    .min(1, 'O título do item é obrigatório')
    .max(200, 'O título do item não pode ter mais de 200 caracteres'),
  description: z.string().optional(),
  startAt: z.string().optional(),
  endAt: z.string().optional(),
  location: z.string().optional(),
  confirmationCode: z.string().optional(),
  sortOrder: z.coerce.number().int().min(0, 'A ordem deve ser maior ou igual a zero'),
  price: z.number().min(0, 'O preço não pode ser negativo').nullable().optional(),
  currency: z.string().max(3, 'A moeda deve ter no máximo 3 caracteres').optional(),
  isIncluded: z.boolean(),
  isVisibleToClient: z.boolean(),
  detailsJson: z.string().optional(),
});

const travelPackageSchema = z.object({
  code: z
    .string()
    .min(1, 'O código do pacote é obrigatório')
    .max(50, 'O código não pode ter mais de 50 caracteres'),
  title: z
    .string()
    .min(1, 'O título do pacote é obrigatório')
    .max(200, 'O título não pode ter mais de 200 caracteres'),
  slug: z
    .string()
    .min(1, 'O slug do pacote é obrigatório')
    .max(200, 'O slug não pode ter mais de 200 caracteres'),
  description: z.string().optional(),
  destination: z
    .string()
    .min(1, 'O destino é obrigatório')
    .max(100, 'O destino não pode ter mais de 100 caracteres'),
  country: z
    .string()
    .min(1, 'O país é obrigatório')
    .max(100, 'O país não pode ter mais de 100 caracteres'),
  startDate: z.string().min(1, 'A data inicial é obrigatória'),
  endDate: z.string().min(1, 'A data final é obrigatória'),
  basePrice: z.number().min(0, 'O preço base não pode ser negativo'),
  currency: z.string().min(1, 'A moeda é obrigatória').max(3, 'A moeda deve ter 3 caracteres'),
  capacity: z.coerce.number().int().min(1, 'A capacidade deve ser maior que zero'),
  status: z.enum(['Draft', 'Published', 'SoldOut', 'Cancelled', 'Archived']),
  coverImageUrl: z
    .string()
    .refine(
      (value) => !value || /^https?:\/\/.+/i.test(value),
      'Informe uma URL válida iniciada por http:// ou https://',
    )
    .optional(),
  metadataJson: z.string().optional(),
  items: z.array(packageItemSchema).min(1, 'Adicione pelo menos um item ao pacote'),
});

type TravelPackageFormValues = z.infer<typeof travelPackageSchema>;

const defaultValues: TravelPackageFormValues = {
  code: '',
  title: '',
  slug: '',
  description: '',
  destination: '',
  country: '',
  startDate: '',
  endDate: '',
  basePrice: 0,
  currency: 'BRL',
  capacity: 1,
  status: 'Draft',
  coverImageUrl: '',
  metadataJson: '',
  items: [],
};

function toDateTimeLocal(value: string | null): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const pad = (part: number) => String(part).padStart(2, '0');

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function toIsoString(value?: string): string | undefined {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default function PackageFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEditMode = Boolean(id);

  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [cityOptions, setCityOptions] = useState<string[]>([]);
  const [countryOptions, setCountryOptions] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
    setValue,
  } = useForm<TravelPackageFormValues>({
    resolver: zodResolver(travelPackageSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const currentStatus = useWatch({ control, name: 'status' });
  const currentCountry = useWatch({ control, name: 'country' });
  const itemsError = errors.items as
    | { message?: string; root?: { message?: string } }
    | undefined;
  const itemsErrorMessage = itemsError?.root?.message ?? itemsError?.message;

  useEffect(() => {
    if (!id) {
      return;
    }

    let isActive = true;

    getTravelPackageById(id)
      .then((packageData) => {
        if (!isActive) {
          return;
        }

        reset({
          code: packageData.code,
          title: packageData.title,
          slug: packageData.slug,
          description: packageData.description ?? '',
          destination: packageData.destination,
          country: packageData.country,
          startDate: packageData.startDate,
          endDate: packageData.endDate,
          basePrice: packageData.basePrice,
          currency: packageData.currency,
          capacity: packageData.capacity,
          status: packageData.status,
          coverImageUrl: packageData.coverImageUrl ?? '',
          metadataJson: '',
          items: packageData.items.map((item) => ({
            id: item.id,
            type: item.type,
            title: item.title,
            description: item.description ?? '',
            startAt: toDateTimeLocal(item.startAt),
            endAt: toDateTimeLocal(item.endAt),
            location: item.location ?? '',
            sortOrder: item.sortOrder,
            price: item.price ?? undefined,
            currency: item.currency ?? '',
            isIncluded: item.isIncluded,
            detailsJson: '',
          })),
        });
      })
      .catch((requestError) => {
        if (isActive) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id, reset]);

  useEffect(() => {
    let isActive = true;

    loadCityOptions()
      .then((options) => {
        if (isActive) {
          setCityOptions(options);
        }
      })
      .catch(() => undefined);

    loadCountryOptions()
      .then((options) => {
        if (isActive) {
          setCountryOptions(options);
        }
      })
      .catch(() => undefined);

    return () => {
      isActive = false;
    };
  }, []);

  function handleAddItem() {
    const maxSortOrder = fields.reduce((max, item) => Math.max(max, item.sortOrder), -1);

    append({
      type: ItemType.Tour,
      title: '',
      description: '',
      startAt: '',
      endAt: '',
      location: '',
      confirmationCode: '',
      sortOrder: maxSortOrder + 1,
      price: undefined,
      currency: 'BRL',
      isIncluded: true,
      isVisibleToClient: false,
      detailsJson: '',
    });
  }

  async function handleTogglePublish() {
    const nextStatus: PackageStatus = currentStatus === 'Published' ? 'Draft' : 'Published';
    setValue('status', nextStatus, { shouldDirty: true, shouldValidate: true });
    await handleSubmit((values) => onSubmit({ ...values, status: nextStatus }))();
  }

  async function onSubmit(values: TravelPackageFormValues) {
    setIsSaving(true);
    setError(null);

    try {
      const dto: TravelPackageCreateDto = {
        code: values.code.trim(),
        title: values.title.trim(),
        slug: values.slug.trim(),
        description: values.description?.trim() || undefined,
        destination: values.destination.trim(),
        country: values.country.trim(),
        startDate: values.startDate,
        endDate: values.endDate,
        basePrice: values.basePrice,
        currency: values.currency.trim().toUpperCase(),
        capacity: values.capacity,
        status: values.status,
        coverImageUrl: values.coverImageUrl?.trim() || undefined,
        metadataJson: values.metadataJson?.trim() || undefined,
        items: values.items.map((item, index) => ({
          id: item.id,
          type: item.type,
          title: item.title.trim(),
          description: item.description?.trim() || undefined,
          startAt: toIsoString(item.startAt),
          endAt: toIsoString(item.endAt),
          location: item.location?.trim() || undefined,
          confirmationCode: item.confirmationCode?.trim() || undefined,
          sortOrder: item.sortOrder ?? index,
          price: item.price ?? undefined,
          currency: item.currency?.trim().toUpperCase() || undefined,
          isIncluded: item.isIncluded,
          isVisibleToClient: item.isVisibleToClient,
          detailsJson: item.detailsJson?.trim() || undefined,
        })),
      };

      if (isEditMode) {
        await updateTravelPackage(id!, dto);
        toast({
          title: 'Pacote atualizado com sucesso',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      } else {
        const packageId = await createTravelPackage(dto);
        toast({
          title: 'Pacote criado com sucesso',
          description: `ID: ${packageId}`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }

      navigate('/packages');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <Box py={10} textAlign="center">
        <Spinner size="xl" thickness="4px" speed="0.65s" emptyColor="neutral.200" color="brand.500" />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={isEditMode ? 'Editar Pacote' : 'Novo Pacote'}
        description={
          isEditMode
            ? 'Atualize os detalhes do pacote e seus itens.'
            : 'Preencha os detalhes do novo pacote e seus itens.'
        }
        action={
          <Button
            size="sm"
            colorScheme="brand"
            leftIcon={<Plus size={16} />}
            onClick={() => setActiveTab(1)}
          >
            Gerenciar Itens
          </Button>
        }
      />

      {error && (
        <Alert status="error" mb={6} borderRadius="lg">
          <AlertIcon />
          <AlertDescription flex="1">{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid templateColumns="repeat(12, 1fr)" gap={6}>
          <GridItem colSpan={{ base: 12, lg: 8 }}>
            <Stack spacing={6}>
              <Tabs index={activeTab} onChange={setActiveTab} variant="enclosed">
                <TabList>
                  <Tab>Informações Gerais</Tab>
                  <Tab>Itens do Pacote ({fields.length})</Tab>
                </TabList>

                <TabPanels>
                  <TabPanel p={0} pt={6}>
                    <Stack spacing={5}>
                      <Grid templateColumns="repeat(12, 1fr)" gap={5}>
                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.code} isRequired>
                            <FormLabel>Código</FormLabel>
                            <Controller
                              name="code"
                              control={control}
                              render={({ field }) => (
                                <Input
                                  {...field}
                                  placeholder="Ex: PAC123"
                                  isDisabled={isEditMode}
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.code?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.slug} isRequired>
                            <FormLabel>Slug</FormLabel>
                            <Controller
                              name="slug"
                              control={control}
                              render={({ field }) => (
                                <Input
                                  {...field}
                                  placeholder="ex-pacote-titulo"
                                  isDisabled={isEditMode}
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.slug?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={12}>
                          <FormControl isInvalid={!!errors.title} isRequired>
                            <FormLabel>Título</FormLabel>
                            <Controller
                              name="title"
                              control={control}
                              render={({ field }) => (
                                <Input {...field} placeholder="Título do pacote" />
                              )}
                            />
                            <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={12}>
                          <FormControl>
                            <FormLabel>Descrição</FormLabel>
                            <Controller
                              name="description"
                              control={control}
                              render={({ field }) => (
                                <Textarea
                                  {...field}
                                  rows={4}
                                  placeholder="Descrição do pacote"
                                />
                              )}
                            />
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.destination} isRequired>
                            <FormLabel>Destino</FormLabel>
                            <Controller
                              name="destination"
                              control={control}
                              render={({ field }) => (
                                <Autocomplete
                                  value={field.value}
                                  onChange={field.onChange}
                                  onBlur={field.onBlur}
                                  name={field.name}
                                  options={cityOptions}
                                  placeholder="Digite para buscar uma cidade"
                                  onSelect={() => {
                                    if (!currentCountry.trim()) {
                                      setValue('country', 'Brasil', {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                      });
                                    }
                                  }}
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.destination?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.country} isRequired>
                            <FormLabel>País</FormLabel>
                            <Controller
                              name="country"
                              control={control}
                              render={({ field }) => (
                                <Autocomplete
                                  value={field.value}
                                  onChange={field.onChange}
                                  onBlur={field.onBlur}
                                  name={field.name}
                                  options={countryOptions}
                                  placeholder="Digite para buscar um país"
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.country?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.startDate} isRequired>
                            <FormLabel>Data de Início</FormLabel>
                            <Controller
                              name="startDate"
                              control={control}
                              render={({ field }) => <Input {...field} type="date" />}
                            />
                            <FormErrorMessage>{errors.startDate?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.endDate} isRequired>
                            <FormLabel>Data de Término</FormLabel>
                            <Controller
                              name="endDate"
                              control={control}
                              render={({ field }) => <Input {...field} type="date" />}
                            />
                            <FormErrorMessage>{errors.endDate?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.basePrice} isRequired>
                            <FormLabel>Preço Base</FormLabel>
                            <Controller
                              name="basePrice"
                              control={control}
                              render={({ field }) => (
                                <CurrencyInput
                                  value={field.value}
                                  onChange={field.onChange}
                                  onBlur={field.onBlur}
                                  name={field.name}
                                  placeholder="R$ 0,00"
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.basePrice?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.currency} isRequired>
                            <FormLabel>Moeda</FormLabel>
                            <Controller
                              name="currency"
                              control={control}
                              render={({ field }) => (
                                <Input {...field} placeholder="BRL" maxLength={3} />
                              )}
                            />
                            <FormErrorMessage>{errors.currency?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.capacity} isRequired>
                            <FormLabel>Capacidade</FormLabel>
                            <Controller
                              name="capacity"
                              control={control}
                              render={({ field }) => (
                                <Input
                                  value={field.value}
                                  onChange={(event) =>
                                    field.onChange(
                                      event.target.value === '' ? 0 : Number(event.target.value),
                                    )
                                  }
                                  onBlur={field.onBlur}
                                  type="number"
                                  min={1}
                                  placeholder="Ex: 30"
                                />
                              )}
                            />
                            <FormErrorMessage>{errors.capacity?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={{ base: 12, md: 6 }}>
                          <FormControl isInvalid={!!errors.status} isRequired>
                            <FormLabel>Status</FormLabel>
                            <Controller
                              name="status"
                              control={control}
                              render={({ field }) => (
                                <Select {...field}>
                                  {statusOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </Select>
                              )}
                            />
                            <FormErrorMessage>{errors.status?.message}</FormErrorMessage>
                          </FormControl>
                        </GridItem>

                        <GridItem colSpan={12}>
                          <Controller
                            name="coverImageUrl"
                            control={control}
                            render={({ field }) => (
                              <CoverImageField
                                value={field.value ?? ''}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                isInvalid={!!errors.coverImageUrl}
                                errorMessage={errors.coverImageUrl?.message}
                              />
                            )}
                          />
                        </GridItem>
                      </Grid>
                    </Stack>
                  </TabPanel>

                  <TabPanel p={0} pt={6}>
                    <Stack spacing={5}>
                      {itemsErrorMessage && (
                        <Text color="red.500" fontSize="sm">
                          {itemsErrorMessage}
                        </Text>
                      )}

                      {fields.length === 0 ? (
                        <Box
                          p={8}
                          borderWidth="2px"
                          borderStyle="dashed"
                          borderColor="neutral.300"
                          borderRadius="lg"
                          textAlign="center"
                          bg="neutral.50"
                        >
                          <Text color="neutral.500" mb={3}>
                            Nenhum item adicionado ao pacote.
                          </Text>
                          <Button
                            leftIcon={<Plus size={16} />}
                            colorScheme="brand"
                            onClick={handleAddItem}
                          >
                            Adicionar Item
                          </Button>
                        </Box>
                      ) : (
                        <Stack spacing={4}>
                          {fields.map((item, index) => (
                            <Box
                              key={item.id}
                              p={4}
                              borderWidth="1px"
                              borderColor="neutral.200"
                              borderRadius="xl"
                              shadow="xs"
                              bg="white"
                            >
                              <HStack mb={3} justify="space-between">
                                <Text fontWeight="bold">
                                  Item {index + 1} —{' '}
                                  {itemTypeOptions.find((option) => option.value === item.type)
                                    ?.label ?? 'Outro'}
                                </Text>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  colorScheme="red"
                                  leftIcon={<Trash2 size={14} />}
                                  onClick={() => remove(index)}
                                >
                                  Remover
                                </Button>
                              </HStack>

                              <Grid templateColumns="repeat(12, 1fr)" gap={4}>
                                <GridItem colSpan={{ base: 12, md: 8 }}>
                                  <FormControl isInvalid={!!errors.items?.[index]?.title}>
                                    <FormLabel>Título</FormLabel>
                                    <Controller
                                      name={`items.${index}.title`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input
                                          {...field}
                                          placeholder="Ex: Voo para Rio de Janeiro"
                                        />
                                      )}
                                    />
                                    <FormErrorMessage>
                                      {errors.items?.[index]?.title?.message}
                                    </FormErrorMessage>
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 4 }}>
                                  <FormControl isInvalid={!!errors.items?.[index]?.type}>
                                    <FormLabel>Tipo</FormLabel>
                                    <Controller
                                      name={`items.${index}.type`}
                                      control={control}
                                      render={({ field }) => (
                                        <Select
                                          value={field.value}
                                          onChange={(event) => field.onChange(event.target.value)}
                                          onBlur={field.onBlur}
                                        >
                                          {itemTypeOptions.map((option) => (
                                            <option key={option.value} value={option.value}>
                                              {option.label}
                                            </option>
                                          ))}
                                        </Select>
                                      )}
                                    />
                                    <FormErrorMessage>
                                      {errors.items?.[index]?.type?.message}
                                    </FormErrorMessage>
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={12}>
                                  <FormControl>
                                    <FormLabel>Descrição</FormLabel>
                                    <Controller
                                      name={`items.${index}.description`}
                                      control={control}
                                      render={({ field }) => (
                                        <Textarea
                                          {...field}
                                          rows={2}
                                          placeholder="Detalhes do item"
                                        />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 6 }}>
                                  <FormControl>
                                    <FormLabel>Local</FormLabel>
                                    <Controller
                                      name={`items.${index}.location`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input {...field} placeholder="Ex: Aeroporto de Guarulhos" />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 3 }}>
                                  <FormControl isInvalid={!!errors.items?.[index]?.sortOrder}>
                                    <FormLabel>Ordem</FormLabel>
                                    <Controller
                                      name={`items.${index}.sortOrder`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input
                                          value={field.value}
                                          onChange={(event) =>
                                            field.onChange(
                                              event.target.value === ''
                                                ? 0
                                                : Number(event.target.value),
                                            )
                                          }
                                          onBlur={field.onBlur}
                                          type="number"
                                          min={0}
                                        />
                                      )}
                                    />
                                    <FormErrorMessage>
                                      {errors.items?.[index]?.sortOrder?.message}
                                    </FormErrorMessage>
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 3 }}>
                                  <FormControl isInvalid={!!errors.items?.[index]?.price}>
                                    <FormLabel>Preço</FormLabel>
                                    <Controller
                                      name={`items.${index}.price`}
                                      control={control}
                                      render={({ field }) => (
                                        <CurrencyInput
                                          value={field.value}
                                          onChange={field.onChange}
                                          onBlur={field.onBlur}
                                          name={field.name}
                                          allowEmpty
                                          placeholder="R$ 0,00"
                                        />
                                      )}
                                    />
                                    <FormErrorMessage>
                                      {errors.items?.[index]?.price?.message}
                                    </FormErrorMessage>
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 3 }}>
                                  <FormControl>
                                    <FormLabel>Moeda</FormLabel>
                                    <Controller
                                      name={`items.${index}.currency`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input {...field} placeholder="BRL" maxLength={3} />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 4 }}>
                                  <FormControl>
                                    <FormLabel>Código de Confirmação</FormLabel>
                                    <Controller
                                      name={`items.${index}.confirmationCode`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input {...field} placeholder="Código de reserva" maxLength={50} />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 4 }}>
                                  <FormControl display="flex" alignItems="center" pt={8}>
                                    <FormLabel mb={0}>Visível para o Cliente</FormLabel>
                                    <Controller
                                      name={`items.${index}.isVisibleToClient`}
                                      control={control}
                                      render={({ field }) => (
                                        <Switch
                                          isChecked={Boolean(field.value)}
                                          onChange={(event) =>
                                            field.onChange(event.target.checked as boolean)
                                          }
                                        />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 4 }}>
                                  <FormControl display="flex" alignItems="center" pt={8}>
                                    <FormLabel mb={0}>Incluído</FormLabel>
                                    <Controller
                                      name={`items.${index}.isIncluded`}
                                      control={control}
                                      render={({ field }) => (
                                        <Switch
                                          isChecked={Boolean(field.value)}
                                          onChange={(event) =>
                                            field.onChange(event.target.checked as boolean)
                                          }
                                        />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 6 }}>
                                  <FormControl>
                                    <FormLabel>Início</FormLabel>
                                    <Controller
                                      name={`items.${index}.startAt`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input {...field} type="datetime-local" />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>

                                <GridItem colSpan={{ base: 12, md: 6 }}>
                                  <FormControl>
                                    <FormLabel>Término</FormLabel>
                                    <Controller
                                      name={`items.${index}.endAt`}
                                      control={control}
                                      render={({ field }) => (
                                        <Input {...field} type="datetime-local" />
                                      )}
                                    />
                                  </FormControl>
                                </GridItem>
                              </Grid>
                            </Box>
                          ))}

                          <Button
                            leftIcon={<Plus size={16} />}
                            colorScheme="brand"
                            onClick={handleAddItem}
                            alignSelf="start"
                          >
                            Adicionar Item
                          </Button>
                        </Stack>
                      )}
                    </Stack>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </Stack>
          </GridItem>

          <GridItem colSpan={{ base: 12, lg: 4 }}>
            <Stack spacing={6} position="sticky" top="24">
              <Box
                bg="white"
                borderWidth="1px"
                borderColor="neutral.200"
                borderRadius="xl"
                shadow="sm"
                p={5}
              >
                <Text fontSize="sm" fontWeight="medium" color="neutral.500" mb={4}>
                  Ações
                </Text>

                <Stack spacing={3}>
                  <Button
                    colorScheme="brand"
                    variant="outline"
                    width="full"
                    onClick={handleTogglePublish}
                    isLoading={isSaving}
                  >
                    {currentStatus === 'Published' ? 'Mover para Rascunho' : 'Publicar'}
                  </Button>

                  <Button
                    type="submit"
                    colorScheme="brand"
                    width="full"
                    isLoading={isSaving}
                    isDisabled={isEditMode && !isDirty}
                  >
                    {isEditMode ? 'Salvar Alterações' : 'Criar Pacote'}
                  </Button>

                  <Button
                    variant="ghost"
                    color="neutral.600"
                    width="full"
                    onClick={() => navigate('/packages')}
                  >
                    Cancelar
                  </Button>
                </Stack>
              </Box>
            </Stack>
          </GridItem>
        </Grid>
      </form>
    </Box>
  );
}
