// What each section of the Admin Panel is for. Plain data, so both the server and the browser can read it.

// What each role is for, and the rules that keep it working (AD-1, AD-4).
export const ROLE_INFO = {
  metadataSpecialist: {
    title: 'Metadata Specialists',
    one: 'metadata specialist',
    flag: 'isMetadataSpecialist',
    description: 'The council that gives the final approval on every submission, checking quality, consistency and duplicates across divisions.',
    notice:
      'Any one member can take a ticket, and one approval is enough. Nobody can take a ticket they submitted, unless they are the only member. When someone leaves, the tickets they took are released for the others. The council always keeps at least one member.',
  },
  platformAdministrator: {
    title: 'Platform Administrators',
    one: 'platform administrator',
    flag: 'isPlatformAdministrator',
    description: 'The people who can open this Admin Panel and change every setting in it.',
    notice: 'There is always at least one. Nobody can remove themselves: another platform administrator has to.',
  },
};

export const MANUAL_ENTRY_INFO = {
  title: 'Manual Entry',
  description: 'Add a dataset or a data element straight to the Metadata Repository. It skips approval: everyone sees it at once, with you named as its submitter and approver. To add many, use Bulk Upload.',
};

export const EDIT_METADATA_INFO = {
  title: 'Edit Metadata',
  description: 'Change a dataset or a data element already in the Metadata Repository. It skips approval: everyone sees the change at once. The approval it had stays as it is, and you become its submitter.',
};

export const ARCHIVE_METADATA_INFO = {
  title: 'Archive Metadata',
  description:
    'Take a dataset or a data element out of use, bring it back, or delete it for good. An archived record leaves the Metadata Repository, Search and every form, but its page still opens, marked Archived. It skips approval.',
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
};
