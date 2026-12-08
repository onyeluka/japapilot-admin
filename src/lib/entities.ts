/**
 * The six admin-managed catalogues. One config drives the list page, the edit
 * form and the server-side payload parser, so adding a column means one edit.
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'select'
  | 'boolean'
  | 'tags'
  | 'json'
  | 'url'
  | 'color';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  section?: string;
  required?: boolean;
  help?: string;
  options?: FieldOption[];
  rows?: number;
  wide?: boolean;
  placeholder?: string;
  readOnly?: boolean;
}

export type ColumnKind =
  | 'text'
  | 'boolean'
  | 'date'
  | 'money'
  | 'tags'
  | 'json';

export interface ColumnConfig {
  name: string;
  label: string;
  kind?: ColumnKind;
}

export interface EntityConfig {
  slug: string;
  table: string;
  label: string;
  singular: string;
  description: string;
  key: string;
  titleField: string;
  subtitleField?: string;
  searchField: string;
  lastVerifiedField?: string;
  updatedField?: string;
  orderBy: string;
  ascending?: boolean;
  accent: string;
  list: ColumnConfig[];
  fields: FieldConfig[];
  defaults: Record<string, unknown>;
}

const FEE_CURRENCIES: FieldOption[] = [
  'NGN',
  'USD',
  'CAD',
  'GBP',
  'EUR',
  'AUD',
].map((value) => ({ value, label: value }));

const WIDE_CURRENCIES: FieldOption[] = [
  'NGN',
  'USD',
  'CAD',
  'GBP',
  'EUR',
  'AUD',
  'NZD',
  'SGD',
  'JPY',
  'SEK',
  'AED',
  'CHF',
].map((value) => ({ value, label: value }));

const GOAL_TYPES: FieldOption[] = [
  { value: 'study', label: 'Study' },
  { value: 'work', label: 'Work' },
  { value: 'pr', label: 'Permanent residence' },
  { value: 'visit', label: 'Visit' },
  { value: 'family', label: 'Family' },
];

const FEE_CATEGORIES: FieldOption[] = [
  { value: 'tuition', label: 'Tuition' },
  { value: 'application_fees', label: 'Application fees' },
  { value: 'test_fees', label: 'Test fees' },
  { value: 'visa_fees', label: 'Visa fees' },
  { value: 'biometrics', label: 'Biometrics' },
  { value: 'medicals', label: 'Medicals' },
  { value: 'flights', label: 'Flights' },
  { value: 'first_month_costs', label: 'First-month costs' },
  { value: 'proof_of_funds', label: 'Proof of funds' },
];

const LINK_PURPOSES: FieldOption[] = [
  { value: 'visa', label: 'Visa & immigration' },
  { value: 'study', label: 'Study & admissions' },
  { value: 'jobs', label: 'Jobs & work' },
  { value: 'tests', label: 'Language & tests' },
  { value: 'credential', label: 'Credential evaluation' },
  { value: 'scholarships', label: 'Scholarships & funding' },
];

export const ENTITIES: Record<string, EntityConfig> = {
  countries: {
    slug: 'countries',
    table: 'country_guides',
    label: 'Countries',
    singular: 'country guide',
    description:
      'Destination pages in Explore: overview, routes, documents, process, costs, schools, jobs and links.',
    key: 'code',
    titleField: 'name',
    subtitleField: 'region',
    searchField: 'name',
    lastVerifiedField: 'last_reviewed',
    updatedField: 'updated_at',
    orderBy: 'name',
    ascending: true,
    accent: '#0E7C4A',
    list: [
      { name: 'code', label: 'Code' },
      { name: 'name', label: 'Name' },
      { name: 'region', label: 'Region' },
      { name: 'last_reviewed', label: 'Last verified', kind: 'date' },
      { name: 'updated_at', label: 'Updated', kind: 'date' },
    ],
    fields: [
      {
        name: 'code',
        label: 'Country code',
        type: 'text',
        section: 'Identity',
        required: true,
        help: 'ISO-3166 alpha-2 (e.g. CA). This is the primary key.',
      },
      {
        name: 'name',
        label: 'Country name',
        type: 'text',
        section: 'Identity',
        required: true,
      },
      {
        name: 'region',
        label: 'Region',
        type: 'select',
        section: 'Identity',
        required: true,
        options: [
          { value: 'Americas', label: 'Americas' },
          { value: 'Europe', label: 'Europe' },
          { value: 'Asia-Pacific', label: 'Asia-Pacific' },
          { value: 'Middle East', label: 'Middle East' },
        ],
      },
      {
        name: 'flag',
        label: 'Flag',
        type: 'text',
        section: 'Identity',
        placeholder: '🇨🇦',
        help: 'Emoji shown in lists and headers.',
      },
      {
        name: 'accent',
        label: 'Accent colour',
        type: 'color',
        section: 'Identity',
        required: true,
      },
      {
        name: 'tagline',
        label: 'Tagline',
        type: 'text',
        section: 'Page copy',
        required: true,
        wide: true,
      },
      {
        name: 'summary',
        label: 'Summary',
        type: 'textarea',
        section: 'Page copy',
        required: true,
        rows: 3,
        wide: true,
      },
      {
        name: 'disclaimer',
        label: 'Disclaimer',
        type: 'textarea',
        section: 'Page copy',
        required: true,
        rows: 3,
        wide: true,
      },
      {
        name: 'content',
        label: 'Guide content (JSON)',
        type: 'json',
        section: 'Content',
        required: true,
        rows: 22,
        wide: true,
        help: 'The eight guide tabs. Must match the CountryGuide shape used by the app.',
      },
      {
        name: 'last_reviewed',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
        required: true,
      },
    ],
    defaults: {
      code: '',
      name: '',
      region: 'Europe',
      flag: '',
      accent: '#0E7C4A',
      tagline: '',
      summary: '',
      disclaimer:
        'Illustrative reference data. Confirm every detail on the official links before applying or paying.',
      content: {},
    },
  },

  routes: {
    slug: 'routes',
    table: 'process_guides',
    label: 'Routes',
    singular: 'route',
    description:
      'Visa-route process guides: fees, ordered steps, documents and processing times.',
    key: 'id',
    titleField: 'name',
    subtitleField: 'category',
    searchField: 'name',
    lastVerifiedField: 'last_verified',
    updatedField: 'updated_at',
    orderBy: 'last_verified',
    accent: '#00A6C8',
    list: [
      { name: 'id', label: 'ID' },
      { name: 'name', label: 'Route' },
      { name: 'country_name', label: 'Country' },
      { name: 'goal_type', label: 'Goal' },
      { name: 'last_verified', label: 'Last verified', kind: 'date' },
    ],
    fields: [
      {
        name: 'id',
        label: 'Route ID',
        type: 'text',
        section: 'Identity',
        required: true,
        help: 'Stable slug, e.g. ca-study-permit. Used by the app to deep-link.',
      },
      {
        name: 'name',
        label: 'Route name',
        type: 'text',
        section: 'Identity',
        required: true,
      },
      {
        name: 'country_code',
        label: 'Country code',
        type: 'text',
        section: 'Identity',
        required: true,
        placeholder: 'CA',
      },
      {
        name: 'country_name',
        label: 'Country name',
        type: 'text',
        section: 'Identity',
        required: true,
      },
      {
        name: 'flag',
        label: 'Flag',
        type: 'text',
        section: 'Identity',
        placeholder: '🇨🇦',
      },
      {
        name: 'goal_type',
        label: 'Goal type',
        type: 'select',
        section: 'Classification',
        required: true,
        options: GOAL_TYPES,
      },
      {
        name: 'category',
        label: 'Category',
        type: 'text',
        section: 'Classification',
        required: true,
        placeholder: 'Study Permit',
      },
      {
        name: 'accent',
        label: 'Accent colour',
        type: 'color',
        section: 'Classification',
        required: true,
      },
      {
        name: 'summary',
        label: 'Summary',
        type: 'textarea',
        section: 'Page copy',
        required: true,
        rows: 3,
        wide: true,
      },
      {
        name: 'authority',
        label: 'Authority',
        type: 'text',
        section: 'Page copy',
        required: true,
        placeholder: 'IRCC',
      },
      {
        name: 'official_url',
        label: 'Official URL',
        type: 'url',
        section: 'Page copy',
        required: true,
        wide: true,
      },
      {
        name: 'currency',
        label: 'Fee currency',
        type: 'select',
        section: 'Page copy',
        required: true,
        options: WIDE_CURRENCIES,
      },
      {
        name: 'content',
        label: 'Process content (JSON)',
        type: 'json',
        section: 'Content',
        required: true,
        rows: 22,
        wide: true,
        help: 'Fees, processing window, ordered steps and document lists.',
      },
      {
        name: 'last_verified',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
        required: true,
      },
    ],
    defaults: {
      id: '',
      name: '',
      country_code: '',
      country_name: '',
      flag: '',
      goal_type: 'study',
      category: '',
      summary: '',
      authority: '',
      official_url: '',
      accent: '#0E7C4A',
      currency: 'USD',
      content: {},
    },
  },

  fees: {
    slug: 'fees',
    table: 'route_fees',
    label: 'Fees',
    singular: 'fee',
    description:
      'The shared price table used by the cost planner. Every row carries the date a human last verified the figure.',
    key: 'id',
    titleField: 'label',
    subtitleField: 'route_id',
    searchField: 'label',
    lastVerifiedField: 'last_verified',
    updatedField: 'updated_at',
    orderBy: 'route_id',
    ascending: true,
    accent: '#F5B301',
    list: [
      { name: 'route_id', label: 'Route' },
      { name: 'category', label: 'Category' },
      { name: 'label', label: 'Label' },
      { name: 'amount', label: 'Amount', kind: 'money' },
      { name: 'last_verified', label: 'Last verified', kind: 'date' },
    ],
    fields: [
      {
        name: 'id',
        label: 'Fee ID',
        type: 'text',
        section: 'Identity',
        required: true,
        help: 'Convention: routeId:category, e.g. ca-study-permit:tuition.',
      },
      {
        name: 'route_id',
        label: 'Route ID',
        type: 'text',
        section: 'Identity',
        required: true,
        placeholder: 'ca-study-permit',
      },
      {
        name: 'category',
        label: 'Category',
        type: 'select',
        section: 'Identity',
        required: true,
        options: FEE_CATEGORIES,
      },
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        section: 'Amount',
        required: true,
        wide: true,
        placeholder: 'Study permit application',
      },
      {
        name: 'amount',
        label: 'Amount',
        type: 'number',
        section: 'Amount',
        required: true,
      },
      {
        name: 'currency',
        label: 'Currency',
        type: 'select',
        section: 'Amount',
        required: true,
        options: FEE_CURRENCIES,
      },
      {
        name: 'notes',
        label: 'Notes',
        type: 'textarea',
        section: 'Amount',
        rows: 3,
        wide: true,
        help: 'Clarify whether the figure is a fee paid or a proof-of-funds target.',
      },
      {
        name: 'source_label',
        label: 'Source label',
        type: 'text',
        section: 'Source',
        placeholder: 'IRCC fee table',
      },
      {
        name: 'source_url',
        label: 'Source URL',
        type: 'url',
        section: 'Source',
        wide: true,
      },
      {
        name: 'last_verified',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
        required: true,
      },
    ],
    defaults: {
      id: '',
      route_id: '',
      category: 'application_fees',
      label: '',
      amount: 0,
      currency: 'USD',
      notes: '',
      source_label: '',
      source_url: '',
    },
  },

  schools: {
    slug: 'schools',
    table: 'school_listings',
    label: 'Schools',
    singular: 'school listing',
    description:
      'The searchable schools directory. One row per school and program.',
    key: 'id',
    titleField: 'school_name',
    subtitleField: 'program_name',
    searchField: 'school_name',
    lastVerifiedField: 'last_reviewed',
    updatedField: 'updated_at',
    orderBy: 'school_name',
    ascending: true,
    accent: '#6E4AD9',
    list: [
      { name: 'school_name', label: 'School' },
      { name: 'country_name', label: 'Country' },
      { name: 'program_name', label: 'Program' },
      { name: 'level', label: 'Level' },
      { name: 'tuition_amount', label: 'Tuition', kind: 'money' },
      { name: 'last_reviewed', label: 'Last verified', kind: 'date' },
    ],
    fields: [
      {
        name: 'id',
        label: 'Listing ID',
        type: 'text',
        section: 'School',
        required: true,
        help: 'Stable slug, e.g. ca-uoft-msc-cs.',
      },
      {
        name: 'school_name',
        label: 'School name',
        type: 'text',
        section: 'School',
        required: true,
      },
      {
        name: 'country_code',
        label: 'Country code',
        type: 'text',
        section: 'School',
        required: true,
        placeholder: 'CA',
      },
      {
        name: 'country_name',
        label: 'Country name',
        type: 'text',
        section: 'School',
        required: true,
      },
      {
        name: 'city',
        label: 'City',
        type: 'text',
        section: 'School',
        required: true,
      },
      {
        name: 'website',
        label: 'Website',
        type: 'url',
        section: 'School',
        wide: true,
      },
      {
        name: 'level',
        label: 'Level',
        type: 'select',
        section: 'Program',
        required: true,
        options: [
          { value: 'diploma', label: 'Diploma' },
          { value: 'bachelor', label: 'Bachelor' },
          { value: 'master', label: 'Master' },
          { value: 'phd', label: 'PhD' },
        ],
      },
      {
        name: 'field',
        label: 'Field of study',
        type: 'text',
        section: 'Program',
        required: true,
        placeholder: 'STEM',
      },
      {
        name: 'program_name',
        label: 'Program name',
        type: 'text',
        section: 'Program',
        required: true,
        wide: true,
      },
      {
        name: 'duration_months',
        label: 'Duration (months)',
        type: 'number',
        section: 'Program',
        required: true,
      },
      {
        name: 'intake_months',
        label: 'Intake months',
        type: 'tags',
        section: 'Program',
        help: 'Comma separated, e.g. September, January.',
        wide: true,
      },
      {
        name: 'language_test',
        label: 'Language test',
        type: 'text',
        section: 'Program',
        placeholder: 'IELTS',
      },
      {
        name: 'language_score',
        label: 'Language score',
        type: 'text',
        section: 'Program',
        placeholder: '7.0',
      },
      {
        name: 'tuition_amount',
        label: 'Tuition amount',
        type: 'number',
        section: 'Costs',
        required: true,
      },
      {
        name: 'currency',
        label: 'Currency',
        type: 'select',
        section: 'Costs',
        required: true,
        options: WIDE_CURRENCIES,
      },
      {
        name: 'tuition_usd',
        label: 'Tuition (USD)',
        type: 'number',
        section: 'Costs',
        required: true,
        help: 'Indicative USD equivalent used for filtering and comparison.',
      },
      {
        name: 'tuition_band',
        label: 'Tuition band',
        type: 'select',
        section: 'Costs',
        required: true,
        options: [
          { value: 'low', label: 'Low' },
          { value: 'mid', label: 'Mid' },
          { value: 'high', label: 'High' },
          { value: 'premium', label: 'Premium' },
        ],
      },
      {
        name: 'scholarships',
        label: 'Scholarships available',
        type: 'boolean',
        section: 'Support',
      },
      {
        name: 'scholarship_note',
        label: 'Scholarship note',
        type: 'text',
        section: 'Support',
        wide: true,
      },
      {
        name: 'post_study_work',
        label: 'Post-study work',
        type: 'boolean',
        section: 'Support',
      },
      {
        name: 'post_study_work_note',
        label: 'Post-study work note',
        type: 'text',
        section: 'Support',
        wide: true,
      },
      {
        name: 'deadlines',
        label: 'Deadlines (JSON)',
        type: 'json',
        section: 'Support',
        required: true,
        rows: 8,
        wide: true,
        help: 'Array of { intake, monthDay, note }. monthDay is recurring MM-DD.',
      },
      {
        name: 'accent',
        label: 'Accent colour',
        type: 'text',
        section: 'Support',
        placeholder: '#0E7C4A',
      },
      {
        name: 'note',
        label: 'Internal note',
        type: 'textarea',
        section: 'Review',
        rows: 2,
        wide: true,
      },
      {
        name: 'last_reviewed',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
        required: true,
      },
    ],
    defaults: {
      id: '',
      school_name: '',
      country_code: '',
      country_name: '',
      city: '',
      website: '',
      level: 'master',
      field: '',
      program_name: '',
      duration_months: 24,
      intake_months: [],
      language_test: '',
      language_score: '',
      tuition_amount: 0,
      currency: 'USD',
      tuition_usd: 0,
      tuition_band: 'mid',
      scholarships: false,
      scholarship_note: '',
      post_study_work: false,
      post_study_work_note: '',
      deadlines: [],
      accent: '#0E7C4A',
      note: '',
    },
  },

  links: {
    slug: 'links',
    table: 'official_links',
    label: 'Links',
    singular: 'link',
    description:
      'The verified official-links hub. Links are grouped by country and purpose.',
    key: 'id',
    titleField: 'title',
    subtitleField: 'official_domain',
    searchField: 'title',
    lastVerifiedField: 'last_verified',
    updatedField: 'updated_at',
    orderBy: 'country_code',
    ascending: true,
    accent: '#1BB978',
    list: [
      { name: 'title', label: 'Title' },
      { name: 'country_code', label: 'Country' },
      { name: 'purpose', label: 'Purpose' },
      { name: 'is_official', label: 'Official', kind: 'boolean' },
      { name: 'last_verified', label: 'Last verified', kind: 'date' },
    ],
    fields: [
      {
        name: 'id',
        label: 'Row ID',
        type: 'text',
        section: 'Identity',
        help: 'Leave blank when creating a link; a UUID is generated automatically.',
      },
      {
        name: 'slug',
        label: 'Slug',
        type: 'text',
        section: 'Identity',
        required: true,
        help: 'Unique, e.g. ca-visa-ircc.',
      },
      {
        name: 'title',
        label: 'Title',
        type: 'text',
        section: 'Identity',
        required: true,
        wide: true,
      },
      {
        name: 'url',
        label: 'URL',
        type: 'url',
        section: 'Identity',
        required: true,
        wide: true,
      },
      {
        name: 'official_domain',
        label: 'Official domain',
        type: 'text',
        section: 'Identity',
        required: true,
        placeholder: 'canada.ca',
      },
      {
        name: 'country_code',
        label: 'Country code',
        type: 'text',
        section: 'Classification',
        required: true,
        placeholder: 'CA or INTL',
      },
      {
        name: 'purpose',
        label: 'Purpose',
        type: 'select',
        section: 'Classification',
        required: true,
        options: LINK_PURPOSES,
      },
      {
        name: 'category',
        label: 'Legacy category',
        type: 'select',
        section: 'Classification',
        options: LINK_PURPOSES,
        help: 'Kept for older clients; usually matches the purpose.',
      },
      {
        name: 'is_official',
        label: 'Official source',
        type: 'boolean',
        section: 'Classification',
        help: 'Only official rows appear in the verified links hub.',
      },
      {
        name: 'description',
        label: 'Description',
        type: 'textarea',
        section: 'Copy',
        rows: 3,
        wide: true,
      },
      {
        name: 'verification_note',
        label: 'Verification note',
        type: 'textarea',
        section: 'Review',
        rows: 2,
        wide: true,
        help: 'Say what was checked and anything that still needs confirmation.',
      },
      {
        name: 'last_verified',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
      },
    ],
    defaults: {
      id: '',
      slug: '',
      title: '',
      url: '',
      official_domain: '',
      country_code: '',
      purpose: 'visa',
      category: 'visa',
      is_official: true,
      description: '',
      verification_note: '',
    },
  },

  roadmaps: {
    slug: 'roadmaps',
    table: 'roadmaps',
    label: 'Roadmaps',
    singular: 'roadmap template',
    description:
      'The roadmap catalogue: stages, steps, links and cost estimates stored as a JSON document.',
    key: 'id',
    titleField: 'name',
    subtitleField: 'route_category',
    searchField: 'name',
    lastVerifiedField: 'last_reviewed',
    updatedField: 'updated_at',
    orderBy: 'name',
    ascending: true,
    accent: '#E4006E',
    list: [
      { name: 'id', label: 'ID' },
      { name: 'name', label: 'Name' },
      { name: 'route_category', label: 'Category' },
      { name: 'countries', label: 'Countries', kind: 'tags' },
      { name: 'last_reviewed', label: 'Last verified', kind: 'date' },
    ],
    fields: [
      {
        name: 'id',
        label: 'Roadmap ID',
        type: 'text',
        section: 'Identity',
        required: true,
        help: 'Stable slug, e.g. canada-study.',
      },
      {
        name: 'name',
        label: 'Name',
        type: 'text',
        section: 'Identity',
        required: true,
        wide: true,
      },
      {
        name: 'route_category',
        label: 'Route category',
        type: 'text',
        section: 'Identity',
        required: true,
        placeholder: 'Study Permit',
      },
      {
        name: 'countries',
        label: 'Countries',
        type: 'tags',
        section: 'Classification',
        help: 'Comma separated country codes, e.g. CA, GB.',
      },
      {
        name: 'goal_types',
        label: 'Goal types',
        type: 'tags',
        section: 'Classification',
        help: 'study, work, pr, visit, family',
      },
      {
        name: 'summary',
        label: 'Summary',
        type: 'textarea',
        section: 'Page copy',
        rows: 3,
        wide: true,
      },
      {
        name: 'document',
        label: 'Template document (JSON)',
        type: 'json',
        section: 'Content',
        required: true,
        rows: 24,
        wide: true,
        help: 'Full RoadmapTemplate: stages, steps, links and cost estimates.',
      },
      {
        name: 'last_reviewed',
        label: 'Last verified',
        type: 'date',
        section: 'Review',
        required: true,
      },
    ],
    defaults: {
      id: '',
      name: '',
      route_category: '',
      countries: [],
      goal_types: [],
      summary: '',
      document: {},
    },
  },
};

export const ENTITY_SLUGS = Object.keys(ENTITIES);

export function getEntity(slug: string): EntityConfig | null {
  return ENTITIES[slug] ?? null;
}

/** Default form values for a new row, with the review date set to today. */
export function emptyRow(config: EntityConfig): Record<string, unknown> {
  const row = structuredClone(config.defaults);
  if (config.lastVerifiedField) {
    row[config.lastVerifiedField] = new Date().toISOString().slice(0, 10);
  }
  return row;
}
