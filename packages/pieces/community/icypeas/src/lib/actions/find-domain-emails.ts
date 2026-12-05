import { createAction, Property } from '@activepieces/pieces-framework';
import { icypeasAuth } from '../auth';
import { icypeasApi } from '../common';

export const findDomainEmails = createAction({
  auth: icypeasAuth,
  name: 'find_domain_emails',
  classification: 'WRITE',
  displayName: 'Find Company Emails',
  description:
    'Finds generic and role-based email addresses (contact@, sales@…) for a company or domain.',
  audience: 'both',
  aiMetadata: {
    description:
      'Scans one company or domain for its role-based email addresses such as contact@ or sales@, returning every address found with its certainty. Use when you need a company inbox rather than a specific person; use Find Email for a named person. Each call starts a new paid scan.',
    idempotent: false,
  },
  props: {
    domainOrCompany: Property.ShortText({
      displayName: 'Company or Domain',
      description: 'The company name or website domain to scan, e.g. `icypeas.com`.',
      required: true,
    }),
    waitForResult: Property.Checkbox({
      displayName: 'Wait for Result',
      description:
        'When enabled, this step waits up to about 90 seconds for the result. When disabled, it returns the search ID right away so you can use **Get Search Result** later.',
      required: false,
      defaultValue: true,
    }),
  },
  async run(context) {
    return icypeasApi.startSingleSearchAndWait({
      apiKey: context.auth.secret_text,
      path: '/domain-search',
      body: { domainOrCompany: context.propsValue.domainOrCompany },
      waitForResult: context.propsValue.waitForResult !== false,
    });
  },
});
