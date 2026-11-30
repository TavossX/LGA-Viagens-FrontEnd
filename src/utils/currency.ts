const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCentsAsBrl(cents: number): string {
  return brlFormatter.format(cents / 100);
}

export function formatNumberAsBrlInput(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) {
    return '';
  }

  return formatCentsAsBrl(Math.round(value * 100));
}

export function extractCentsFromInput(value: string): number | null {
  const digits = value.replace(/\D/g, '');

  if (!digits) {
    return null;
  }

  return Number(digits);
}
