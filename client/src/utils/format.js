const checkedFormat = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  day: 'numeric',
  month: 'short',
});

export const formatCheckedAt = (iso) => (iso ? checkedFormat.format(new Date(iso)) : '');

export const AWB_PATTERN = /^[A-Za-z0-9-]{4,30}$/;
export const cleanAwb = (value) => value.replace(/\s+/g, '').toUpperCase();
