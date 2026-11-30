import {
  Box,
  Button,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  HStack,
  Image,
  Input,
  Spinner,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useToast,
} from '@chakra-ui/react';
import { Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { uploadImage } from '../api/uploads';
import { getApiErrorMessage } from '../utils/apiError';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface CoverImageFieldProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  isInvalid?: boolean;
  errorMessage?: string;
}

export default function CoverImageField({
  value,
  onChange,
  onBlur,
  isInvalid,
  errorMessage,
}: CoverImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const hasPreview = /^https?:\/\/.+/i.test(value);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    setUploadError(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Envie uma imagem nos formatos JPG, PNG ou WEBP.');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadError('A imagem deve ter no máximo 5 MB.');
      return;
    }

    setIsUploading(true);

    try {
      const url = await uploadImage(file);
      onChange(url);
      toast({
        title: 'Imagem enviada com sucesso',
        status: 'success',
        duration: 2500,
        isClosable: true,
      });
    } catch (requestError) {
      setUploadError(getApiErrorMessage(requestError));
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <FormControl isInvalid={isInvalid || Boolean(uploadError)}>
      <FormLabel>Imagem de Capa</FormLabel>

      <Tabs variant="enclosed" size="sm">
        <TabList>
          <Tab>Enviar do computador</Tab>
          <Tab>Link externo</Tab>
        </TabList>

        <TabPanels>
          <TabPanel px={0} pt={4}>
            <Box
              borderWidth="2px"
              borderStyle="dashed"
              borderColor={isDragging ? 'brand.400' : 'neutral.300'}
              bg={isDragging ? 'brand.50' : 'neutral.50'}
              borderRadius="xl"
              p={5}
              textAlign="center"
              cursor={isUploading ? 'wait' : 'pointer'}
              transition="border-color 0.15s ease, background-color 0.15s ease"
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if ((event.key === 'Enter' || event.key === ' ') && !isUploading) {
                  event.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                void handleFile(event.dataTransfer.files[0]);
              }}
              onClick={() => {
                if (!isUploading) {
                  fileInputRef.current?.click();
                }
              }}
            >
              {isUploading ? (
                <HStack justify="center" spacing={3}>
                  <Spinner size="sm" color="brand.500" />
                  <Text fontSize="sm" color="neutral.600">
                    Enviando imagem...
                  </Text>
                </HStack>
              ) : (
                <>
                  <Box as={Upload} boxSize={6} color="brand.500" mx="auto" mb={2} />
                  <Text fontSize="sm" fontWeight="semibold" color="neutral.700">
                    Arraste uma imagem ou clique para selecionar
                  </Text>
                  <Text fontSize="xs" color="neutral.500" mt={1}>
                    JPG, PNG ou WEBP, até 5 MB
                  </Text>
                </>
              )}
            </Box>

            <Input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              display="none"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />

            <FormHelperText>
              A imagem será enviada para o servidor e usada como capa do pacote.
            </FormHelperText>
          </TabPanel>

          <TabPanel px={0} pt={4}>
            <Input
              value={value}
              onChange={(event) => {
                setUploadError(null);
                onChange(event.target.value);
              }}
              onBlur={onBlur}
              placeholder="https://exemplo.com/imagem.jpg"
            />
            <FormHelperText>
              Informe uma URL pública iniciada por http:// ou https://.
            </FormHelperText>
          </TabPanel>
        </TabPanels>
      </Tabs>

      {hasPreview && (
        <Box position="relative" mt={4}>
          <Image
            src={value}
            alt="Pré-visualização da imagem de capa"
            width="full"
            maxH="240px"
            objectFit="cover"
            borderRadius="xl"
            borderWidth="1px"
            borderColor="neutral.200"
          />
          <Button
            position="absolute"
            top={2}
            right={2}
            size="xs"
            colorScheme="red"
            leftIcon={<Trash2 size={14} />}
            onClick={() => {
              setUploadError(null);
              onChange('');
            }}
          >
            Remover
          </Button>
        </Box>
      )}

      <FormErrorMessage>{uploadError ?? errorMessage}</FormErrorMessage>
    </FormControl>
  );
}
