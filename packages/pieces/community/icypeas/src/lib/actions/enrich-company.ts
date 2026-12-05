import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';

export const enrichCompany = createAction({
  auth: icypeasAuth,
  name: 'enrich_company',
  classification: 'READ',
  displayName: 'Enrich LinkedIn Company',
  description:
    'Gets the public data of a company (website, industry, headcount, address…) from its LinkedIn company page URL.',
  audience: 'both',
  aiMetadata: {
    description:
      'Returns the public data of one company (name, website, industry, headcount, founding year, address) from its LinkedIn company page URL, flattened into one record. Use Enrich LinkedIn Profile for a person. Credits are charged when the company is found.',
    idempotent: true,
  },
  props: {
    url: Property.ShortText({
      displayName: 'LinkedIn Company URL',
      description: 'The company page URL, e.g. `https://www.linkedin.com/company/icypeas`.',
      required: true,
    }),
  },
  async run(context) {
    const body = await icypeasApi.request<ScrapeResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.GET,
      path: '/scrape/company',
      queryParams: { url: context.propsValue.url.trim() },
    });
    return {
      search_id: body.searchId ?? null,
      status: body.status ?? null,
      ...icypeasApi.flattenRecord({
        value: icypeasApi.isRecord(body.result) ? body.result : {},
        prefix: '',
      }),
    };
  },
});

type ScrapeResponse = IcypeasResponse & {
  searchId?: string;
  status?: string;
  result?: unknown;
};
