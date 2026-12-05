import { Property } from '@activepieces/pieces-framework';
import { icypeasApi } from '.';

function buildPeopleQuery({
  currentJobTitle,
  currentCompanyName,
  location,
  keyword,
  advancedQuery,
}: {
  currentJobTitle: unknown[] | undefined;
  currentCompanyName: unknown[] | undefined;
  location: unknown[] | undefined;
  keyword: unknown[] | undefined;
  advancedQuery: Record<string, unknown> | undefined;
}): Record<string, unknown> {
  const simpleFilters = Object.entries({
    currentJobTitle,
    currentCompanyName,
    location,
    keyword,
  }).reduce<Record<string, unknown>>((acc, [field, values]) => {
    const include = icypeasApi.toStringList({ values });
    return include.length ? { ...acc, [field]: { include } } : acc;
  }, {});
  const query = { ...simpleFilters, ...(advancedQuery ?? {}) };
  if (Object.keys(query).length === 0) {
    throw new Error('Set at least one filter to search people.');
  }
  return query;
}

const peopleFilterProps = {
  currentJobTitle: Property.Array({
    displayName: 'Current Job Titles',
    description: 'Match people whose current job title contains any of these, e.g. `CEO`, `Head of Sales`.',
    required: false,
  }),
  currentCompanyName: Property.Array({
    displayName: 'Current Companies',
    description: 'Match people who currently work at any of these companies.',
    required: false,
  }),
  location: Property.Array({
    displayName: 'Locations',
    description: 'Match people located in any of these places. Two-letter country codes work best, e.g. `FR`, `US`, or `Paris, France`.',
    required: false,
  }),
  keyword: Property.Array({
    displayName: 'Keywords',
    description: 'Match people whose whole profile (titles, skills, descriptions…) mentions any of these words.',
    required: false,
  }),
  advancedQuery: Property.Json({
    displayName: 'Advanced Filters',
    description:
      'Optional filters in Icypeas format, merged with the fields above. See the [list of filters](https://api-doc.icypeas.com/reference/find-people#available-filters). Example: `{"totalYearsOfExperience": {">=": 5}, "languages": {"include": ["French"]}}`.',
    required: false,
  }),
};

export const peopleQuery = {
  buildPeopleQuery,
  peopleFilterProps,
};
