import 'server-only';
import {
  dataElementGovernance,
  dataElementOperationalMetadata,
  dataElementRelationships,
  dataElements,
  datasetAliases,
  datasetGovernance,
  datasetLinkedElements,
  datasets,
  divisions,
} from './mockData';

// The Business Metadata module's public functions: the only way the rest of the app gets its data.

export async function getDatasets() {
  return datasets;
}

export async function getDataElements() {
  return dataElements;
}

/** Every data element, with the same fields as a new one in the Add Metadata form. */
export async function getDataElementsForForm() {
  return dataElements.map((element) => ({
    ...element,
    dataProducer: dataElementGovernance[element.id]?.dataProducerDivision,
    dataSteward: dataElementGovernance[element.id]?.dataSteward,
    ...dataElementOperationalMetadata[element.id],
  }));
}

/** Every division that can own data, with its data steward and the person who approves for it. */
export async function getDivisions() {
  return divisions;
}

/** A dataset with its aliases, governance and linked data elements, or null if there is none. */
export async function getDataset(id) {
  const dataset = datasets.find((item) => item.id === id);
  if (!dataset) return null;

  const linkedElementIds = datasetLinkedElements[id] ?? [];

  return {
    ...dataset,
    aliases: datasetAliases[id] ?? [],
    governance: datasetGovernance[id],
    linkedElements: dataElements.filter((element) => linkedElementIds.includes(element.id)),
  };
}

/** A data element with its relationships, operational metadata and governance, or null if there is none. */
export async function getDataElement(id) {
  const dataElement = dataElements.find((item) => item.id === id);
  if (!dataElement) return null;

  return {
    ...dataElement,
    relationships: dataElementRelationships[id] ?? [],
    operationalMetadata: dataElementOperationalMetadata[id],
    governance: dataElementGovernance[id],
  };
}

/** Datasets and data elements whose name, definition or owner contains the query. */
export async function searchMetadata(query) {
  if (!query) return [];

  const text = query.toLowerCase();
  const matches = (item) =>
    [item.name, item.definition, item.dataOwner].some((field) => field.toLowerCase().includes(text));

  return [
    ...datasets.filter(matches).map((item) => ({ ...item, itemType: 'Dataset' })),
    ...dataElements.filter(matches).map((item) => ({ ...item, itemType: 'Data Element' })),
  ];
}

export async function getMetadataStats() {
  return {
    datasets: datasets.length,
    dataElements: dataElements.length,
    dataDomains: new Set(dataElements.map((element) => element.dataDomain)).size,
  };
}
