import { Box, Flex, Heading, HStack, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <Flex
      align={{ base: 'flex-start', md: 'center' }}
      justify="space-between"
      direction={{ base: 'column', md: 'row' }}
      gap={4}
      mb={8}
    >
      <HStack spacing={4} align="center">
        <Box
          w="4px"
          h="34px"
          borderRadius="full"
          bgGradient="linear(to-b, brand.500, brand.800)"
          flexShrink={0}
        />
        <Box>
          <Heading size="lg" color="neutral.900">
            {title}
          </Heading>
          {description && (
            <Text color="neutral.500" mt={1}>
              {description}
            </Text>
          )}
        </Box>
      </HStack>
      {action}
    </Flex>
  );
}
