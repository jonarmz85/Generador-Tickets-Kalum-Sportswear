
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(amount);
};

export const getNextFolio = (): string => {
  const lastFolio = localStorage.getItem('ks_last_folio_number');
  const nextNumber = lastFolio ? parseInt(lastFolio, 10) + 1 : 1;
  
  const year = new Date().getFullYear();
  // Format: KS-2024-0001
  return `KS-${year}-${nextNumber.toString().padStart(4, '0')}`;
};

export const saveLastFolio = (folio: string): void => {
  const parts = folio.split('-');
  const lastNumber = parts[parts.length - 1];
  localStorage.setItem('ks_last_folio_number', lastNumber);
};

export const getCurrentDate = (): string => {
  const now = new Date();
  return now.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};
