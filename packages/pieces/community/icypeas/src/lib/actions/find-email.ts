import { createAction, Property } from '@activepieces/pieces-framework';
import { icypeasAuth } from '../auth';
import { icypeasApi } from '../common';

export const findEmail = createAction({
  auth: icypeasAuth,
  name: 'find_email',
  classification: 'WRITE',
  displayName: 'Find Email',
  description:
    "Finds a person's professional email address from their name and company.",
  audience: 'both',
  aiMetadata: {
    description:
      "Finds the professional email address of one person from their first and/or last name and their company name or domain, returning the best email with its certainty (ultra_sure, very_sure, probable). Use when you know who the person is and where they work; use Find Phone Number for phone numbers. Each call starts a new paid search, so retries can consume credits again.",
    idempotent: false,
  },
  props: {
    firstname: Property.ShortText({
      displayName: 'First Name',
      description: 'The first name of the person. Can be empty if Last Name is set.',
      required: false,
    }),
    lastname: Property.ShortText({
      displayName: 'Last Name',
      description: 'The last name of the person. Can be empty if First Name is set.',
      required: false,
    }),
    domainOrCompany: Property.ShortText({
      displayName: 'Company or Domain',
      description:
        'The company name or website domain where the person works, e.g. `icypeas.com` or `Icypeas`.',
      required: true,
    }),
    waitForResult: Property.Checkbox({
      displayName: 'Wait for Result',
      description:
        'Icypeas searches take a few seconds. When enabled, this step waits up to about 90 seconds for the result. When disabled, it returns the search ID right away so you can use **Get Search Result** later.',
      required: false,
      defaultValue: true,
    }),
  },
  async run(context) {
    const { firstname, lastname, domainOrCompany, waitForResult } =
      context.propsValue;
    if (!firstname && !lastname) {
      throw new Error('Provide a First Name, a Last Name, or both.');
    }
    return icypeasApi.startSingleSearchAndWait({
      apiKey: context.auth.secret_text,
      path: '/email-search',
      body: {
        firstname: firstname ?? '',
        lastname: lastname ?? '',
        domainOrCompany,
      },
      waitForResult: waitForResult !== false,
    });
  },
});
