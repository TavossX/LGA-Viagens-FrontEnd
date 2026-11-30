import { Input, type InputProps } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FocusEvent } from 'react';
import { extractCentsFromInput, formatCentsAsBrl, formatNumberAsBrlInput } from '../utils/currency';

interface CurrencyInputProps extends Omit<InputProps, 'value' | 'onChange' | 'type'> {
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  allowEmpty?: boolean;
}

export default function CurrencyInput({
  value,
  onChange,
  allowEmpty = false,
  onFocus,
  onBlur,
  ...rest
}: CurrencyInputProps) {
  const [text, setText] = useState(() => formatNumberAsBrlInput(value));
  const isFocused = useRef(false);

  useEffect(() => {
    if (!isFocused.current) {
      setText(formatNumberAsBrlInput(value));
    }
  }, [value]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const cents = extractCentsFromInput(event.target.value);

    if (cents === null) {
      setText('');
      onChange(allowEmpty ? null : 0);
      return;
    }

    setText(formatCentsAsBrl(cents));
    onChange(cents / 100);
  }

  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    isFocused.current = true;
    onFocus?.(event);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    isFocused.current = false;

    const cents = extractCentsFromInput(event.target.value);

    if (cents === null) {
      setText(allowEmpty ? '' : formatCentsAsBrl(0));
    } else {
      setText(formatCentsAsBrl(cents));
    }

    onBlur?.(event);
  }

  return (
    <Input
      {...rest}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      value={text}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  );
}
