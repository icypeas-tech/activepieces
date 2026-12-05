import { createAction } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';
import { peopleQuery } from '../common/people-query';

export const countPeople = createAction({
  auth: icypeasAuth,
  name: 'count_people',
  classification: 'SEARCH',
  displayName: 'Count People',
  description:
    'Counts the people in the Icypeas lead database matching your filters. Free.',
  audience: 'both',
  aiMetadata: {
    description:
      'Returns how many people in the Icypeas B2B lead database match the given filters (job title, company, location, keywords or advanced filters) without returning them. Free, read-only and safe to retry; use it to refine filters before calling Search People, which costs credits.',
    idempotent: true,
  },
  props: peopleQuery.peopleFilterProps,
  async run(context) {
    const body = await icypeasApi.request<CountResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.POST,
      path: '/find-people/count',
      body: { query: peopleQuery.buildPeopleQuery(context.propsValue) },
    });
    return { total: body.total ?? 0 };
  },
});

type CountResponse = IcypeasResponse & { total?: number };
