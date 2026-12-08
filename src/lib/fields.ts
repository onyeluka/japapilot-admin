import type { EntityConfig, FieldConfig } from './entities';

/** Value shown in an input for an existing row. */
export function inputValue(
  row: Record<string, unknown>,
  field: FieldConfig,
): string {
  const value = row[field.name];

  switch (field.type) {
    case 'json':
      return JSON.stringify(value ?? {}, null, 2);
    case 'tags':
      return Array.isArray(value) ? value.join(', ') : '';
    case 'date':
      return value ? String(value).slice(0, 10) : '';
    case 'number':
      return value === null || value === undefined ? '' : String(value);
    case 'boolean':
      return '';
    default:
      return value === null || value === undefined ? '' : String(value);
  }
}

export function isChecked(
  row: Record<string, unknown>,
  field: FieldConfig,
): boolean {
  return row[field.name] === true;
}

export type ParsedPayload =
  | { ok: true; payload: Record<string, unknown> }
  | { ok: false; error: string };

/**
 * Turns a submitted form into a JSON row snapshot. Unknown keys are ignored and
 * every value is coerced to the column type the table expects.
 */
export function parsePayload(
  config: EntityConfig,
  formData: FormData,
): ParsedPayload {
  const payload: Record<string, unknown> = {};

  for (const field of config.fields) {
    if (field.type === 'boolean') {
      payload[field.name] =
        formData.get(field.name) === 'true' ||
        formData.get(field.name) === 'on';
      continue;
    }

    const raw = formData.get(field.name);
    const value = typeof raw === 'string' ? raw : '';

    if (field.type === 'number') {
      if (!value.trim()) {
        if (field.required) {
          return { ok: false, error: `${field.label} is required.` };
        }
        payload[field.name] = null;
        continue;
      }
      const number = Number(value);
      if (!Number.isFinite(number)) {
        return { ok: false, error: `${field.label} must be a number.` };
      }
      payload[field.name] = number;
      continue;
    }

    if (field.type === 'tags') {
      payload[field.name] = value
        .split(/[,\n]/)
        .map((part) => part.trim())
        .filter(Boolean);
      continue;
    }

    if (field.type === 'json') {
      if (!value.trim()) {
        if (field.required) {
          return { ok: false, error: `${field.label} is required.` };
        }
        payload[field.name] = null;
        continue;
      }
      try {
        payload[field.name] = JSON.parse(value);
      } catch {
        return {
          ok: false,
          error: `${field.label} is not valid JSON. Check brackets and quotes.`,
        };
      }
      continue;
    }

    if (field.type === 'date') {
      const trimmed = value.trim();
      if (!trimmed) {
        if (field.required) {
          return { ok: false, error: `${field.label} is required.` };
        }
        payload[field.name] = null;
        continue;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return { ok: false, error: `${field.label} must be a valid date.` };
      }
      payload[field.name] = trimmed;
      continue;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      if (field.required) {
        return { ok: false, error: `${field.label} is required.` };
      }
      payload[field.name] = null;
      continue;
    }
    payload[field.name] = trimmed;
  }

  return { ok: true, payload };
}
