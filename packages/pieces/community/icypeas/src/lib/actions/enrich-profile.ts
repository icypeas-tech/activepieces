import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';

export const enrichProfile = createAction({
  auth: icypeasAuth,
  name: 'enrich_profile',
  classification: 'READ',
  displayName: 'Enrich LinkedIn Profile',
  description:
    'Gets the public data of a person (headline, location, experience, skills…) from their LinkedIn profile URL.',
  audience: 'both',
  aiMetadata: {
    description:
      'Returns the public professional data of one person (name, headline, location, positions, education, skills) from their LinkedIn profile URL, flattened into one record. Use Enrich LinkedIn Company for a company page. Credits are charged when the profile is found.',
    idempotent: true,
  },
  props: {
    url: Property.ShortText({
      displayName: 'LinkedIn Profile URL',
      description: 'The profile URL, e.g. `https://www.linkedin.com/in/jane-doe`.',
      required: true,
    }),
  },
  async run(context) {
    const body = await icypeasApi.request<ScrapeResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.GET,
      path: '/scrape/profile',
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
