import type { HttpRequest } from '@azure/functions';
import type { ApiFieldError } from '@cargovibe/shared';
import type { z } from 'zod';

import { ValidationError } from '../errors';

/**
 * Reads the JSON body of a request and checks it against a schema.
 *
 * Returns the validated and normalised data, or throws a ValidationError
 * that lists every field that failed. Past this point the rest of the API
 * can trust the data it receives.
 */
export async function parseJsonBody<T>(request: HttpRequest, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ValidationError('The request body must be valid JSON');
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ValidationError('The request body is not valid', toFieldErrors(result.error));
  }
  return result.data;
}

/** Converts the validation library's findings into the API's own error format. */
function toFieldErrors(error: z.ZodError): ApiFieldError[] {
  return error.issues.flatMap((issue) => {
    // Unknown fields arrive grouped in one finding; report each under its name.
    if (issue.code === 'unrecognized_keys') {
      return issue.keys.map((key) => ({ field: key, message: 'is not an accepted field' }));
    }
    return [{ field: issue.path.join('.') || 'body', message: issue.message }];
  });
}
