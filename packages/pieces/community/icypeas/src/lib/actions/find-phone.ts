import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';

export const findPhone = createAction({
  auth: icypeasAuth,
  name: 'find_phone',
  classification: 'READ',
  displayName: 'Find Phone Number',
  description:
    "Finds a person's phone numbers from their email address or LinkedIn profile URL.",
  audience: 'both',
  aiMetadata: {
    description:
      'Looks up the phone numbers of one person from either their email address or their LinkedIn profile URL (not both) and returns them immediately, best candidate first. Use Find Phone Numbers (Bulk) for up to 50 people in one call. Credits are only charged when a number is found.',
    idempotent: true,
  },
  props: {
    email: Property.ShortText({
      displayName: 'Email',
      description:
        'The email address of the person. Fill in either Email or LinkedIn Profile URL, not both.',
      required: false,
    }),
    profileUrl: Property.ShortText({
      displayName: 'LinkedIn Profile URL',
      description:
        'The LinkedIn profile URL of the person, e.g. `https://www.linkedin.com/in/jane-doe`. Fill in either Email or LinkedIn Profile URL, not both.',
      required: false,
    }),
  },
  async run(context) {
    const email = context.propsValue.email?.trim();
    const profileUrl = context.propsValue.profileUrl?.trim();
    if (!email === !profileUrl) {
      throw new Error('Fill in either Email or LinkedIn Profile URL, not both.');
    }
    const body = await icypeasApi.request<PhoneSearchResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.POST,
      path: '/sync/phone-search',
      body: email ? { email } : { profileUrl },
    });
    const phones = body.phones ?? [];
    return {
      search_id: body.searchId ?? null,
      status: body.status ?? null,
      phone: phones[0] ?? null,
      all_phones: phones.length ? phones.join(', ') : null,
      phone_count: phones.length,
    };
  },
});

type PhoneSearchResponse = IcypeasResponse & {
  status?: string;
  phones?: string[];
  searchId?: string;
};
