// What a bulk upload file looks like (PRD 6.8): its three sheets and their columns. The template is written from
// this, and an uploaded file is read with it, so the two always match. The page shows the limits.

export const SHEETS = { readMe: 'Read Me', datasets: 'Datasets', elements: 'Data Elements' };

/** The largest file, in bytes. next.config.mjs lets a server action receive a little more than this. */
export const MAX_FILE_SIZE = 4 * 1024 * 1024;

/** The most filled-in rows each sheet can have. The template's dropdowns reach this far. */
export const MAX_ROWS = { datasets: 200, elements: 1000 };

/**
 * The columns of the two sheets, in order. `field` is the field's name in the Add Metadata form. `list` names the
 * values to pick from: one of the Admin Panel's lists, `divisions`, or `yesNo`. `many` marks a cell that holds several
 * names, separated by semicolons or line breaks. `mayBeMissing` marks a column a file can leave out: templates
 * downloaded before it was added don't have it. `help` and `example` are for the Read Me sheet.
 */
export const COLUMNS = {
  datasets: [
    { field: 'title', label: 'Dataset Title', required: true, width: 32, help: 'The name people know the dataset by, in words.', example: 'Daily Transaction Log' },
    { field: 'definition', label: 'Definition', required: true, width: 56, help: 'What the dataset holds, in a sentence or two.', example: 'Every sale and refund of the day, one row per transaction.' },
    { field: 'type', label: 'Dataset Type', required: true, width: 18, list: 'datasetTypes', help: 'Pick from the dropdown.' },
    { field: 'ownerDivision', label: 'Data Owner', required: true, width: 32, list: 'divisions', help: 'The division that owns the dataset. Pick from the dropdown.' },
    { field: 'confidentialityLevel', label: 'Confidentiality Level', required: true, width: 24, list: 'confidentialityLevels', help: 'Pick from the dropdown.' },
    { field: 'elements', label: 'Data Elements', required: true, width: 48, many: true, help: 'The names of the data elements in the dataset, separated by semicolons. Each one is a row of the Data Elements sheet, or is already in the Metadata Repository.', example: 'Customer ID; Order Amount; Order Date' },
    { field: 'aliases', label: 'Aliases', width: 32, many: true, help: 'Other names people use for it, separated by semicolons.', example: 'Transaction Journal; Sales Log' },
    { field: 'technicalMetadata', label: 'Technical Metadata Information', width: 40, mayBeMissing: true, help: 'Where the data is stored: system, database, schema and table.', example: 'Database: sales_dwh, Table: daily_transactions' },
  ],
  elements: [
    { field: 'name', label: 'Name', required: true, width: 32, help: 'In words. No two data elements can have the same name, and one that is already in the Metadata Repository can’t be added again.', example: 'Order Amount' },
    { field: 'definition', label: 'Definition', required: true, width: 56, help: 'What the data element means, in a sentence or two.', example: 'The total value of an order, including tax.' },
    { field: 'dataDomain', label: 'Data Domain', required: true, width: 24, list: 'dataDomains', help: 'The business subject it belongs to. Pick from the dropdown.' },
    { field: 'dataOwner', label: 'Data Owner', required: true, width: 32, list: 'divisions', help: 'The division that owns the data element. Pick from the dropdown.' },
    { field: 'dataProducer', label: 'Data Producer', required: true, width: 32, list: 'divisions', help: 'The division that creates the data. Pick from the dropdown.' },
    { field: 'dataType', label: 'Data Type', required: true, width: 16, list: 'dataTypes', help: 'Pick from the dropdown.' },
    { field: 'length', label: 'Length', required: true, width: 12, help: 'How long a value can be.', example: '18,2' },
    { field: 'example', label: 'Example', required: true, width: 28, help: 'One realistic value.', example: '1250.00' },
    { field: 'isPII', label: 'Is PII', required: true, width: 12, list: 'yesNo', help: 'Whether it can identify a person: Yes or No.', example: 'No' },
    { field: 'confidentialityLevel', label: 'Confidentiality Level', required: true, width: 24, list: 'confidentialityLevels', help: 'Pick from the dropdown.' },
    { field: 'aliases', label: 'Aliases', width: 32, many: true, help: 'Other names people use for it, separated by semicolons.', example: 'Order Total; Order Value' },
    { field: 'businessLogic', label: 'Business Logic', width: 40, help: 'The rules behind it.', example: 'Cancelled orders count as zero.' },
    { field: 'formulation', label: 'Formulation', width: 40, help: 'How it is calculated, if it is.', example: 'Item Price × Quantity + Tax' },
    { field: 'dataRetention', label: 'Data Retention', width: 24, help: 'How long it is kept.', example: '7 years' },
    { field: 'technicalMetadata', label: 'Technical Metadata Information', width: 40, mayBeMissing: true, help: 'Where the data is stored: system, database, schema, table and column.', example: 'Table: sales.orders, Column: total_amount' },
    { field: 'backupCriteria', label: 'Backup Criteria', width: 32, help: 'When and how it is backed up.', example: 'Every night' },
    { field: 'restoreCriteria', label: 'Restore Criteria', width: 32, help: 'How fast it must be restored.', example: 'Within 4 hours' },
    { field: 'logsCriteria', label: 'Logs Criteria', width: 32, help: 'What is logged about its use.', example: 'Every change, kept for 1 year' },
    { field: 'slaRules', label: 'SLA Rules', width: 32, help: 'When it must be available.', example: 'Ready by 08:00 every working day' },
  ],
};

export const count = (number, one, many = `${one}s`) => `${number.toLocaleString('en-US')} ${number === 1 ? one : many}`;

/** "3 datasets and 12 data elements", leaving out what there is none of. */
export const describeAmounts = ({ datasets, elements }) =>
  [datasets && count(datasets, 'dataset'), elements && count(elements, 'data element')].filter(Boolean).join(' and ');
