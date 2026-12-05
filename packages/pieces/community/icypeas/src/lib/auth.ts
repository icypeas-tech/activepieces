import { PieceAuth } from '@activepieces/pieces-framework';
import { httpClient, HttpMethod } from '@activepieces/pieces-common';

export const icypeasAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `To get your API key:
1. Log in to Icypeas and open the [API page](https://app.icypeas.com/bo/api).
2. Activate API access if it is not already on.
3. Copy your **API key** and paste it here.`,
  required: true,
  validate: async ({ auth }) => {
    try {
      const response = await httpClient.sendRequest<{ success?: boolean }>({
        method: HttpMethod.POST,
        url: 'https://app.icypeas.com/api/bulk-single-searchs/read',
        headers: { Authorization: auth },
        body: { mode: 'single', limit: 1 },
      });
      if (response.body.success === false) {
        return { valid: false, error: 'Icypeas rejected this API key.' };
      }
      return { valid: true };
    } catch {
      return { valid: false, error: 'Invalid API key.' };
    }
  },
});
