import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { icypeasAuth } from '../auth';
import { icypeasApi, IcypeasResponse } from '../common';
import { peopleQuery } from '../common/people-query';

export const searchPeople = createAction({
  auth: icypeasAuth,
  name: 'search_people',
  classification: 'SEARCH',
  displayName: 'Search People',
  description:
    'Finds people in the Icypeas lead database by job title, company, location and more.',
  audience: 'both',
  aiMetadata: {
    description:
      'Searches the Icypeas B2B lead database and returns one page of matching people with their name, title, profile URL and current company. Use Count People first (free) to check the number of matches; each person returned costs credits. Pass the returned pagination_token to get the next page.',
    idempotent: true,
  },
  props: {
    ...peopleQuery.peopleFilterProps,
    pageSize: Property.Number({
      displayName: 'Results per Page',
      description: 'How many people to return, between 1 and 200. Each person returned costs credits.',
      required: false,
      defaultValue: 25,
    }),
    paginationToken: Property.ShortText({
      displayName: 'Pagination Token',
      description:
        'Leave empty for the first page. To get the next page, paste the `pagination_token` returned by a previous run with the same filters (valid 15 minutes).',
      required: false,
    }),
  },
  async run(context) {
    const { pageSize, paginationToken } = context.propsValue;
    const size = Math.min(Math.max(Math.trunc(pageSize ?? 25), 1), 200);
    const body = await icypeasApi.request<FindPeopleResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.POST,
      path: '/find-people',
      body: {
        query: peopleQuery.buildPeopleQuery(context.propsValue),
        pagination: paginationToken ? { token: paginationToken, size } : { size },
      },
    });
    return {
      total: body.total ?? 0,
      pagination_token: body.pagination?.token ?? null,
      people: (body.leads ?? []).map((lead) => ({
        firstname: lead.firstname ?? null,
        lastname: lead.lastname ?? null,
        headline: lead.headline ?? null,
        profile_url: lead.profileUrl ?? null,
        job_title: lead.lastJobTitle ?? null,
        job_start_date: lead.lastJobStartDate ?? null,
        address: lead.address ?? null,
        company_name: lead.lastCompanyName ?? null,
        company_url: lead.lastCompanyUrl ?? null,
        company_website: lead.lastCompanyWebsite ?? null,
        company_size: lead.lastCompanySize ?? null,
        company_industry: lead.lastCompanyIndustry ?? null,
        company_address: lead.lastCompanyAddress ?? null,
      })),
    };
  },
});

type FindPeopleResponse = IcypeasResponse & {
  total?: number;
  pagination?: { token?: string };
  leads?: {
    firstname?: string;
    lastname?: string;
    headline?: string;
    profileUrl?: string;
    lastJobTitle?: string;
    lastJobStartDate?: string;
    address?: string;
    lastCompanyName?: string;
    lastCompanyUrl?: string;
    lastCompanyWebsite?: string;
    lastCompanySize?: number;
    lastCompanyIndustry?: string;
    lastCompanyAddress?: string;
  }[];
};
