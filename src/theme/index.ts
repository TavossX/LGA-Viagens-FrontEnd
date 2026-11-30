import { extendTheme, type ThemeConfig } from '@chakra-ui/react';

const config: ThemeConfig = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const brand = {
  50: '#EDF5FC',
  100: '#D9EAF8',
  200: '#B2D1ED',
  300: '#7FB4E2',
  400: '#3E8FD4',
  500: '#0067C4',
  600: '#005AAE',
  700: '#004A92',
  800: '#003B81',
  900: '#002B5F',
  950: '#001B3D',
};

const neutral = {
  50: '#F7F9FC',
  100: '#EEF2F7',
  200: '#DCE5F0',
  300: '#C3D0E0',
  400: '#93A5BD',
  500: '#5C6F87',
  600: '#4F637D',
  700: '#394B63',
  800: '#25364B',
  900: '#14243A',
  950: '#0A1728',
};

const theme = extendTheme({
  config,
  colors: {
    brand,
    neutral,
  },
  fonts: {
    heading: "'Funnel Sans', 'Segoe UI', system-ui, sans-serif",
    body: "'Funnel Sans', 'Segoe UI', system-ui, sans-serif",
    mono: "'JetBrains Mono', 'Cascadia Code', Consolas, monospace",
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '18px',
    '2xl': '24px',
    '3xl': '32px',
  },
  shadows: {
    xs: '0 1px 2px rgba(0, 27, 61, 0.06)',
    sm: '0 2px 8px rgba(0, 27, 61, 0.06)',
    md: '0 8px 24px rgba(0, 27, 61, 0.08)',
    lg: '0 16px 40px rgba(0, 27, 61, 0.10)',
    xl: '0 24px 64px rgba(0, 27, 61, 0.12)',
    '2xl': '0 32px 80px rgba(0, 27, 61, 0.16)',
    outline: '0 0 0 3px rgba(0, 103, 196, 0.24)',
  },
  styles: {
    global: {
      'html, body, #root': {
        minHeight: '100%',
      },
      body: {
        bg: 'neutral.50',
        color: 'neutral.800',
        fontFamily: 'body',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      },
      '::selection': {
        bg: 'brand.200',
        color: 'brand.900',
      },
      '*::placeholder': {
        color: 'neutral.600',
      },
      '*': {
        borderColor: 'neutral.200',
      },
    },
  },
  components: {
    Heading: {
      baseStyle: {
        fontFamily: 'heading',
        letterSpacing: '-0.015em',
        color: 'neutral.900',
      },
    },
    Button: {
      defaultProps: {
        colorScheme: 'brand',
      },
      baseStyle: {
        borderRadius: 'lg',
        fontWeight: 600,
        _focusVisible: {
          boxShadow: 'outline',
        },
      },
    },
    Input: {
      defaultProps: {
        variant: 'outline',
      },
      variants: {
        outline: {
          field: {
            bg: 'white',
            borderColor: 'neutral.200',
            borderRadius: 'lg',
            _hover: {
              borderColor: 'neutral.300',
            },
            _focusVisible: {
              borderColor: 'brand.500',
              boxShadow: 'outline',
            },
          },
        },
      },
    },
    Select: {
      defaultProps: {
        variant: 'outline',
      },
      variants: {
        outline: {
          field: {
            bg: 'white',
            borderColor: 'neutral.200',
            borderRadius: 'lg',
            _hover: {
              borderColor: 'neutral.300',
            },
            _focusVisible: {
              borderColor: 'brand.500',
              boxShadow: 'outline',
            },
          },
        },
      },
    },
    Textarea: {
      defaultProps: {
        variant: 'outline',
      },
      variants: {
        outline: {
          bg: 'white',
          borderColor: 'neutral.200',
          borderRadius: 'lg',
          _hover: {
            borderColor: 'neutral.300',
          },
          _focusVisible: {
            borderColor: 'brand.500',
            boxShadow: 'outline',
          },
        },
      },
    },
    FormLabel: {
      baseStyle: {
        fontSize: 'sm',
        fontWeight: 600,
        color: 'neutral.700',
        mb: 1.5,
      },
    },
    Card: {
      baseStyle: {
        container: {
          bg: 'white',
          borderWidth: '1px',
          borderColor: 'neutral.200',
          borderRadius: 'xl',
          boxShadow: 'sm',
        },
      },
    },
    Badge: {
      baseStyle: {
        borderRadius: 'full',
        textTransform: 'none',
        fontWeight: 600,
        px: 2.5,
        py: 0.5,
      },
    },
    Table: {
      variants: {
        simple: {
          th: {
            borderColor: 'neutral.100',
            color: 'neutral.500',
            fontSize: 'xs',
            fontWeight: 700,
            textTransform: 'uppercase',
          },
          td: {
            borderColor: 'neutral.100',
          },
        },
      },
    },
    Menu: {
      baseStyle: {
        list: {
          borderColor: 'neutral.200',
          borderRadius: 'lg',
          boxShadow: 'md',
          py: 2,
        },
        item: {
          borderRadius: 'md',
          _focus: {
            bg: 'brand.50',
          },
          _hover: {
            bg: 'brand.50',
          },
        },
      },
    },
    Tabs: {
      variants: {
        enclosed: {
          tab: {
            fontWeight: 600,
            borderTopRadius: 'lg',
          },
          tablist: {
            borderColor: 'neutral.200',
          },
        },
      },
    },
  },
});

export default theme;
