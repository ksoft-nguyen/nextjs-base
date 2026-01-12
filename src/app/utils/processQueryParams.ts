import { QueryParams } from "../types";

export function processQueryParams(params?: QueryParams): URLSearchParams {
  const queryParams = new URLSearchParams();

  if (!params) return queryParams;

  // Handle standard pagination
  if (params.page) {
    queryParams.append('page', params.page.toString());
  }

  // Handle limit (can be 'unlimited')
  if (params.limit) {
    queryParams.append('limit', params.limit.toString());
  }

  // Handle orderBy
  if (params.orderBy) {
    queryParams.append('orderBy', params.orderBy);
  }

  // Handle include with pipe separator
  if (params.include) {
    const includeList = params.include.split('|');
    if (includeList.length > 0) {
      queryParams.append('include', includeList.join('|'));
    }
  }

  // Handle search with multiple fields
  if (params.searchKey && params.searchBy) {
    queryParams.append('searchKey', params.searchKey.toString());
    if (Array.isArray(params.searchBy)) {
      queryParams.append('searchBy', JSON.stringify(params.searchBy));
    } else {
      queryParams.append('searchBy', JSON.stringify([params.searchBy]));
    }
  }

  // Process all other parameters, handling special operators
  Object.entries(params).forEach(([key, value]) => {
    // Skip already processed params
    if (['page', 'limit', 'orderBy', 'include', 'searchKey', 'searchBy'].includes(key)) {
      return;
    }

    if (value === undefined || value === null) {
      return;
    }

    // Handle special operators
    if (typeof key === 'string') {
      // Handle negation
      if (key.endsWith('!')) {
        const baseKey = key.slice(0, -1);
        queryParams.append(`${baseKey}!=`, value.toString());
        return;
      }

      // Handle array operators like [lt], [gt], etc.
      const matches = key.match(/^(\w+)\[(\w+)\]$/);
      if (matches) {
        const [, baseKey, operator] = matches;
        queryParams.append(`${baseKey}[${operator}]`,
          Array.isArray(value) ? JSON.stringify(value) : value.toString());
        return;
      }

      // Handle LIKE patterns with asterisks
      if (typeof value === 'string') {
        if (value.startsWith('*') && value.endsWith('*')) {
          queryParams.append(key, `*${value.slice(1, -1)}*`);
          return;
        } else if (value.startsWith('*')) {
          queryParams.append(key, `*${value.slice(1)}`);
          return;
        } else if (value.endsWith('*')) {
          queryParams.append(key, `${value.slice(0, -1)}*`);
          return;
        }
      }

      // Handle null values
      if (value === null) {
        queryParams.append(key, '[null]');
        return;
      }

      // Standard parameter
      queryParams.append(key, value.toString());
    }
  });

  return queryParams;
}
