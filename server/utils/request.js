export function requireFields(source, fields) {
  const missing = fields.filter((field) => {
    const value = source[field];
    return value === undefined || value === null || String(value).trim() === '';
  });

  if (missing.length) {
    const err = new Error(`${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} required`);
    err.status = 400;
    throw err;
  }
}

export function numberParam(value, name) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    const err = new Error(`${name} must be a valid number`);
    err.status = 400;
    throw err;
  }
  return number;
}
