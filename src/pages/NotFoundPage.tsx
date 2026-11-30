import { Box, Button, Flex, Heading, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <Flex minH="100vh" align="center" justify="center" bg="neutral.50" p={4}>
      <Box textAlign="center">
        <Heading size="2xl" color="brand.600">
          404
        </Heading>
        <Text mt={2} color="neutral.500">
          A página que você procura não existe.
        </Text>
        <Button mt={6} onClick={() => navigate('/')}>
          Voltar ao dashboard
        </Button>
      </Box>
    </Flex>
  );
}
