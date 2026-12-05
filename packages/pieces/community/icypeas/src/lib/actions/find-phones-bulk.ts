import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';

export const findPhonesBulk = createAction({
  auth: icypeasAuth,
  name: 'find_phones_bulk',
  classification: 'READ',
  displayName: 'Find Phone Numbers (Bulk)',
  description:
    'Finds the phone numbers of up to 50 people from their email addresses or LinkedIn profile URLs.',
  audience: 'both',
  aiMetadata: {
    description:
      'Looks up phone numbers for 1 to 50 people in one call, where each input is an email address or a LinkedIn profile URL (both kinds can be mixed). Returns one row per input, in input order. Use Find Phone Number for a single person. Credits are only charged for numbers found.',
    idempotent: true,
  },
  props: {
    people: Property.Array({
      displayName: 'Emails or LinkedIn Profile URLs',
      description:
        'Between 1 and 50 items. Each item is an email address (e.g. `jane@acme.com`) or a LinkedIn profile URL (e.g. `https://www.linkedin.com/in/john-doe`).',
      required: true,
    }),
  },
  async run(context) {
    const people = icypeasApi.toStringList({ values: context.propsValue.people });
    if (people.length === 0 || people.length > 50) {
      throw new Error('Provide between 1 and 50 emails or LinkedIn profile URLs.');
    }
    const body = await icypeasApi.request<BulkPhoneSearchResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.POST,
      path: '/sync/bulk-search',
      body: { type: 'phone-search', data: people },
    });
    return (body.data ?? []).map((row, index) => {
      const phones = row.phones ?? [];
      return {
        input: people[index] ?? null,
        search_id: row.searchId ?? null,
        status: row.status ?? null,
        phone: phones[0] ?? null,
        all_phones: phones.length ? phones.join(', ') : null,
        phone_count: phones.length,
      };
    });
  },
});

type BulkPhoneSearchResponse = IcypeasResponse & {
  data?: { status?: string; phones?: string[]; searchId?: string }[];
};
