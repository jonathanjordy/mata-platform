import AddMetadata, { sections as addMetadataSections } from './AddMetadata';
import AdminPanel, { sections as adminPanelSections } from './AdminPanel';
import Approvals, { sections as approvalsSections } from './Approvals';
import DatasetsAndElements, { sections as datasetsSections } from './DatasetsAndElements';
import FindingMetadata, { sections as findingMetadataSections } from './FindingMetadata';
import KeyTerms, { sections as keyTermsSections } from './KeyTerms';
import Ownership, { sections as ownershipSections } from './Ownership';
import Roles, { sections as rolesSections } from './Roles';
import WhatIsGamma, { sections as whatIsGammaSections } from './WhatIsGamma';

/** Each topic's text and its sections, by the slug in topics.js. */
export const CONTENT = {
  'what-is-gamma': { Content: WhatIsGamma, sections: whatIsGammaSections },
  'key-terms': { Content: KeyTerms, sections: keyTermsSections },
  'datasets-and-data-elements': { Content: DatasetsAndElements, sections: datasetsSections },
  ownership: { Content: Ownership, sections: ownershipSections },
  roles: { Content: Roles, sections: rolesSections },
  'finding-metadata': { Content: FindingMetadata, sections: findingMetadataSections },
  'add-metadata': { Content: AddMetadata, sections: addMetadataSections },
  approvals: { Content: Approvals, sections: approvalsSections },
  'admin-panel': { Content: AdminPanel, sections: adminPanelSections },
};
