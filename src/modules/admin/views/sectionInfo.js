// What each section of the Admin Panel is for. Plain data, so both the server and the browser can read it.

// What each role is for, and the rules that keep it working (AD-1, AD-4).
export const ROLE_INFO = {
  metadataSpecialist: {
    title: 'Metadata Specialists',
    one: 'metadata specialist',
    flag: 'isMetadataSpecialist',
    description: 'The council that gives the final approval on every submission, checking quality, consistency and duplicates across divisions.',
    notice:
      'Any one member can take a ticket, and one approval is enough. Nobody can take a ticket they submitted. When someone leaves, the tickets they took are released for the others. The council always keeps at least one member.',
  },
  catalogAdministrator: {
    title: 'Catalog Administrators',
    one: 'catalog administrator',
    flag: 'isCatalogAdministrator',
    description: 'The IT and data platform team who connect data sources and run scans.',
    notice: 'They will use Catalog Management, which isn’t built yet. Data source passwords stay in server settings, never in GAMMA.',
  },
  platformAdministrator: {
    title: 'Platform Administrators',
    one: 'platform administrator',
    flag: 'isPlatformAdministrator',
    description: 'The people who can open this Admin Panel and change every setting in it.',
    notice: 'There is always at least one. Nobody can remove themselves: another platform administrator has to.',
  },
};

// Every list people pick from in forms, with what it is for.
export const LIST_INFO = {
  dataDomains: {
    title: 'Data Domains',
    one: 'data domain',
    description: 'The business subject areas a data element belongs to. Submitters pick one for every new data element.',
  },
  dataTypes: {
    title: 'Data Types',
    one: 'data type',
    description: 'What kind of value a data element holds. Submitters pick one for every new data element.',
  },
  datasetTypes: {
    title: 'Dataset Types',
    one: 'dataset type',
    description: 'What kind of thing a dataset is. Submitters pick one for every new dataset.',
  },
  confidentialityLevels: {
    title: 'Confidentiality Levels',
    one: 'confidentiality level',
    description: 'How carefully data must be handled. Every dataset and data element has a level, shown as a colored badge.',
  },
  elementCategories: {
    title: 'Data Element Categories',
    one: 'category',
    description: 'What sort of information a data element is, shown on its page.',
  },
};
