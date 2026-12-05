import { createAction, Property } from '@activepieces/pieces-framework';
import { icypeasAuth } from '../auth';
import { icypeasApi } from '../common';

export const verifyEmail = createAction({
  auth: icypeasAuth,
  name: 'verify_email',
  classification: 'WRITE',
  displayName: 'Verify Email',
  description: 'Checks whether an email address exists and is safe to send to.',
  audience: 'both',
  aiMetadata: {
    description:
      'Checks the deliverability of one email address and returns its certainty (ultra_sure, very_sure, probable, undeliverable, not_found). Use before sending to an address you already have; use Find Email when you only know the name and company. Each call starts a new paid verification.',
    idempotent: false,
  },
  props: {
    email: Property.ShortText({
      displayName: 'Email',
      description: 'The email address to verify.',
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
      path: '/email-verification',
      body: { email: context.propsValue.email },
      waitForResult: context.propsValue.waitForResult !== false,
    });
  },
});
