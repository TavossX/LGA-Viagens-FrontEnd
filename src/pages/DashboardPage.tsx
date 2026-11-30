import {
  Badge,
  Box,
  Card,
  CardBody,
  Flex,
  Heading,
  Icon,
  SimpleGrid,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Text,
  VStack,
} from '@chakra-ui/react';
import {
  CalendarCheck2,
  Package,
  Ticket,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { useAuthStore } from '../stores/authStore';

interface Metric {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  color: string;
}

const metrics: Metric[] = [
  {
    label: 'Reservas Ativas',
    value: '—',
    hint: 'Aguardando integração',
    icon: CalendarCheck2,
    color: 'brand.500',
  },
  {
    label: 'Pacotes Publicados',
    value: '—',
    hint: 'Aguardando integração',
    icon: Package,
    color: 'brand.700',
  },
  {
    label: 'Vouchers Emitidos',
    value: '—',
    hint: 'Aguardando integração',
    icon: Ticket,
    color: 'brand.400',
  },
  {
    label: 'Receita do Mês',
    value: '—',
    hint: 'Aguardando integração',
    icon: Wallet,
    color: 'brand.800',
  },
];

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const firstName = user?.name?.split(' ')[0] ?? 'Staff';

  return (
    <Box>
      <PageHeader
        title={`Olá, ${firstName}`}
        description="Acompanhe os principais indicadores da operação."
        action={
          <Badge colorScheme="brand" variant="subtle" borderRadius="full" px={3} py={1}>
            Visão geral
          </Badge>
        }
      />

      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing={5}>
        {metrics.map((metric) => (
          <Card
            key={metric.label}
            borderRadius="xl"
            borderWidth="1px"
            borderColor="neutral.200"
            shadow="sm"
            transition="all 0.2s ease"
            _hover={{ shadow: 'md', transform: 'translateY(-2px)' }}
          >
            <CardBody>
              <Flex justify="space-between" align="flex-start">
                <Box>
                  <Stat>
                    <StatLabel fontSize="sm" color="neutral.500">
                      {metric.label}
                    </StatLabel>
                    <StatNumber fontSize="3xl" mt={1}>
                      {metric.value}
                    </StatNumber>
                    <StatHelpText mb={0}>{metric.hint}</StatHelpText>
                  </Stat>
                </Box>
                <Flex
                  align="center"
                  justify="center"
                  boxSize={11}
                  borderRadius="xl"
                  bg="brand.50"
                  color={metric.color}
                >
                  <Icon as={metric.icon} boxSize={5} />
                </Flex>
              </Flex>
            </CardBody>
          </Card>
        ))}
      </SimpleGrid>

      <Card mt={6} borderRadius="xl" borderWidth="1px" borderColor="neutral.200" shadow="sm">
        <CardBody>
          <VStack align="stretch" spacing={3}>
            <Heading size="md">Atividade recente</Heading>
            <Text color="neutral.500" fontSize="sm">
              Os indicadores e a linha do tempo serão conectados às APIs de reservas,
              pagamentos e vouchers nas próximas etapas.
            </Text>
            <Box
              borderWidth="1px"
              borderStyle="dashed"
              borderColor="brand.100"
              bg="brand.50"
              borderRadius="lg"
              p={8}
              textAlign="center"
            >
              <Text color="neutral.500" fontSize="sm">
                Nenhuma atividade para exibir por enquanto.
              </Text>
            </Box>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}
