import { createPiece, PieceCategory } from '@activepieces/pieces-framework';
import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { icypeasAuth } from './lib/auth';
import { icypeasApi } from './lib/common';
import { findEmail } from './lib/actions/find-email';
import { verifyEmail } from './lib/actions/verify-email';
import { findDomainEmails } from './lib/actions/find-domain-emails';
import { getSearchResult } from './lib/actions/get-search-result';
import { findPhone } from './lib/actions/find-phone';
import { findPhonesBulk } from './lib/actions/find-phones-bulk';
import { countPeople } from './lib/actions/count-people';
import { searchPeople } from './lib/actions/search-people';
import { enrichProfile } from './lib/actions/enrich-profile';
import { enrichCompany } from './lib/actions/enrich-company';

export const icypeas = createPiece({
  displayName: 'Icypeas',
  description:
    'Find and verify professional emails, find phone numbers, search a B2B lead database and enrich LinkedIn profiles and companies.',
  auth: icypeasAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://cdn.activepieces.com/pieces/icypeas.png',
  categories: [PieceCategory.SALES_AND_CRM],
  authors: ['icypeas-tech'],
  actions: [
    findEmail,
    verifyEmail,
    findDomainEmails,
    getSearchResult,
    findPhone,
    findPhonesBulk,
    countPeople,
    searchPeople,
    enrichProfile,
    enrichCompany,
    createCustomApiCallAction({
      auth: icypeasAuth,
      baseUrl: () => icypeasApi.baseUrl,
      authMapping: async (auth) => ({
        Authorization: auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
