import { Box, Input, type InputProps } from '@chakra-ui/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

interface AutocompleteProps extends Omit<InputProps, 'value' | 'onChange' | 'onSelect'> {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  onSelect?: (value: string) => void;
  maxSuggestions?: number;
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function Autocomplete({
  value,
  onChange,
  options,
  onSelect,
  maxSuggestions = 8,
  onFocus,
  onBlur,
  ...rest
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const term = normalize(value.trim());

    if (!term) {
      return options.slice(0, maxSuggestions);
    }

    return options
      .filter((option) => normalize(option).includes(term))
      .slice(0, maxSuggestions);
  }, [maxSuggestions, options, value]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);

    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  function selectOption(option: string) {
    onChange(option);
    onSelect?.(option);
    setIsOpen(false);
    setHighlightedIndex(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setIsOpen(true);
      }

      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((current) => Math.min(current + 1, suggestions.length - 1));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === 'Enter' && highlightedIndex >= 0) {
      event.preventDefault();
      selectOption(suggestions[highlightedIndex]);
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  }

  return (
    <Box ref={containerRef} position="relative">
      <Input
        {...rest}
        value={value}
        autoComplete="off"
        onChange={(event) => {
          onChange(event.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={(event) => {
          setIsOpen(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setIsOpen(false);
          setHighlightedIndex(-1);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
      />
      {isOpen && suggestions.length > 0 && (
        <Box
          position="absolute"
          top="calc(100% + 4px)"
          left={0}
          right={0}
          zIndex={20}
          maxH="240px"
          overflowY="auto"
          bg="white"
          borderWidth="1px"
          borderColor="neutral.200"
          borderRadius="lg"
          boxShadow="md"
          py={1}
        >
          {suggestions.map((option, index) => (
            <Box
              key={option}
              px={3}
              py={2}
              fontSize="sm"
              cursor="pointer"
              bg={index === highlightedIndex ? 'brand.50' : 'transparent'}
              color={index === highlightedIndex ? 'brand.700' : 'neutral.700'}
              onMouseEnter={() => setHighlightedIndex(index)}
              onMouseDown={(event) => {
                event.preventDefault();
                selectOption(option);
              }}
            >
              {option}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
