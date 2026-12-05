import {
  httpClient,
  HttpMethod,
  QueryParams,
} from '@activepieces/pieces-common';

async function request<T extends IcypeasResponse>({
  apiKey,
  method,
  path,
  body,
  queryParams,
}: {
  apiKey: string;
  method: HttpMethod;
  path: string;
  body?: Record<string, unknown>;
  queryParams?: QueryParams;
}): Promise<T> {
  const response = await httpClient.sendRequest<T>({
    method,
    url: `${BASE_URL}${path}`,
    headers: { Authorization: apiKey },
    body,
    queryParams,
  });
  assertSuccess({ body: response.body });
  return response.body;
}

function assertSuccess({ body }: { body: IcypeasResponse }): void {
  if (body.success !== false) {
    return;
  }
  const errors = body.validationErrors ?? [];
  if (errors.length > 0) {
    const details = errors
      .map(
        (error) =>
          `${error.field ?? 'request'}: ${
            error.humanReadableMessage ?? error.message ?? 'invalid value'
          }`
      )
      .join('; ');
    throw new Error(`Icypeas rejected the request. ${details}`);
  }
  throw new Error(
    'Icypeas could not run this search right now. Nothing was charged, please retry.'
  );
}

async function readSearchItem({
  apiKey,
  searchId,
}: {
  apiKey: string;
  searchId: string;
}): Promise<SearchItem> {
  const body = await request<ReadResultsResponse>({
    apiKey,
    method: HttpMethod.POST,
    path: '/bulk-single-searchs/read',
    body: { id: searchId },
  });
  const item = body.items?.[0];
  if (!item) {
    throw new Error(`No Icypeas search found with ID ${searchId}.`);
  }
  return item;
}

async function startSingleSearchAndWait({
  apiKey,
  path,
  body,
  waitForResult,
}: {
  apiKey: string;
  path: string;
  body: Record<string, unknown>;
  waitForResult: boolean;
}): Promise<FlatSearchResult> {
  const created = await request<CreateSearchResponse>({
    apiKey,
    method: HttpMethod.POST,
    path,
    body,
  });
  const searchId = created.item?._id;
  if (!searchId) {
    throw new Error('Icypeas did not return a search ID.');
  }
  if (!waitForResult) {
    return flattenSearchItem({
      item: { _id: searchId, status: created.item?.status ?? 'NONE' },
    });
  }
  const item = await pollSearchItem({
    apiKey,
    searchId,
    attemptsLeft: MAX_POLL_ATTEMPTS,
  });
  return flattenSearchItem({ item });
}

async function pollSearchItem({
  apiKey,
  searchId,
  attemptsLeft,
}: {
  apiKey: string;
  searchId: string;
  attemptsLeft: number;
}): Promise<SearchItem> {
  await sleep({ ms: POLL_INTERVAL_MS });
  const item = await readSearchItem({ apiKey, searchId });
  if (!PENDING_STATUSES.includes(item.status) || attemptsLeft <= 1) {
    return item;
  }
  return pollSearchItem({ apiKey, searchId, attemptsLeft: attemptsLeft - 1 });
}

function sleep({ ms }: { ms: number }): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function flattenSearchItem({ item }: { item: SearchItem }): FlatSearchResult {
  const emails = item.results?.emails ?? [];
  const best = emails[0];
  return {
    search_id: item._id,
    status: item.status,
    is_finished: !PENDING_STATUSES.includes(item.status),
    firstname: item.results?.firstname || null,
    lastname: item.results?.lastname || null,
    fullname: item.results?.fullname || null,
    email: best?.email ?? null,
    email_certainty: best?.certainty ?? null,
    mx_provider: best?.mxProvider ?? null,
    all_emails: emails.length
      ? emails.map((e) => `${e.email} (${e.certainty})`).join(', ')
      : null,
    created_at: item.system?.createdAt ?? null,
  };
}

function flattenRecord({
  value,
  prefix,
}: {
  value: Record<string, unknown>;
  prefix: string;
}): Record<string, string | number | boolean | null> {
  return Object.entries(value).reduce<
    Record<string, string | number | boolean | null>
  >((acc, [key, entry]) => {
    const snakeKey = toSnakeCase({ key });
    const flatKey = prefix ? `${prefix}_${snakeKey}` : snakeKey;
    if (entry === null || entry === undefined) {
      return { ...acc, [flatKey]: null };
    }
    if (Array.isArray(entry)) {
      return { ...acc, [flatKey]: joinArray({ values: entry }) };
    }
    if (isRecord(entry)) {
      return { ...acc, ...flattenRecord({ value: entry, prefix: flatKey }) };
    }
    if (
      typeof entry === 'string' ||
      typeof entry === 'number' ||
      typeof entry === 'boolean'
    ) {
      return { ...acc, [flatKey]: entry };
    }
    return { ...acc, [flatKey]: String(entry) };
  }, {});
}

function toSnakeCase({ key }: { key: string }): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1_$2')
    .toLowerCase();
}

function joinArray({ values }: { values: unknown[] }): string | null {
  if (values.length === 0) {
    return null;
  }
  return values
    .map((v) => {
      if (isRecord(v) && typeof v['value'] === 'string') {
        return v['value'];
      }
      return typeof v === 'object' ? JSON.stringify(v) : String(v);
    })
    .join(', ');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toStringList({ values }: { values: unknown[] | undefined }): string[] {
  return (values ?? [])
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
}

const BASE_URL = 'https://app.icypeas.com/api';
const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 30;
const PENDING_STATUSES = ['NONE', 'SCHEDULED', 'IN_PROGRESS'];

export const icypeasApi = {
  baseUrl: BASE_URL,
  request,
  readSearchItem,
  startSingleSearchAndWait,
  flattenSearchItem,
  flattenRecord,
  isRecord,
  toStringList,
};

export type IcypeasResponse = {
  success?: boolean;
  validationErrors?: {
    field?: string;
    message?: string;
    humanReadableMessage?: string;
  }[];
};

export type SearchItem = {
  _id: string;
  status: string;
  results?: {
    firstname?: string;
    lastname?: string;
    fullname?: string;
    emails?: { email: string; certainty: string; mxProvider?: string }[];
  };
  system?: { createdAt?: string };
};

export type FlatSearchResult = {
  search_id: string;
  status: string;
  is_finished: boolean;
  firstname: string | null;
  lastname: string | null;
  fullname: string | null;
  email: string | null;
  email_certainty: string | null;
  mx_provider: string | null;
  all_emails: string | null;
  created_at: string | null;
};

type CreateSearchResponse = IcypeasResponse & {
  item?: { _id: string; status: string };
};

type ReadResultsResponse = IcypeasResponse & {
  items?: SearchItem[];
};
