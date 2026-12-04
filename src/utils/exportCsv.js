const CSV_HEADERS = ['date', 'category', 'amount', 'note', 'paymentMethod'];

export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildExpensesCsv(expenses, categoryMap = {}) {
  const sorted = [...expenses].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  );

  const rows = sorted.map((expense) => {
    const categoryName = categoryMap[expense.categoryId] || 'Other';
    return [
      expense.date,
      categoryName,
      expense.amount,
      expense.note ?? '',
      expense.paymentMethod ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [CSV_HEADERS.join(','), ...rows].join('\r\n');
}

export function downloadCsvFile(csvContent, filename = 'expenses.csv') {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
