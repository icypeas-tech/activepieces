import { createAction, Property } from '@activepieces/pieces-framework';
import { icypeasAuth } from '../auth';
import { icypeasApi } from '../common';

export const getSearchResult = createAction({
  auth: icypeasAuth,
  name: 'get_search_result',
  classification: 'READ',
  displayName: 'Get Search Result',
  description:
    'Gets the result of an email search, email verification or company email search from its search ID.',
  audience: 'both',
  aiMetadata: {
    description:
      'Reads the current status and result of one earlier Icypeas email search, email verification or domain scan by its search ID. Use it to collect a result that was not finished when the search was started. Read-only and safe to retry.',
    idempotent: true,
  },
  props: {
    searchId: Property.ShortText({
      displayName: 'Search ID',
      description:
        'The `search_id` returned by **Find Email**, **Verify Email** or **Find Company Emails**.',
      required: true,
    }),
  },
  async run(context) {
    const item = await icypeasApi.readSearchItem({
      apiKey: context.auth.secret_text,
      searchId: context.propsValue.searchId,
    });
    return icypeasApi.flattenSearchItem({ item });
  },
});
