import 'server-only';
import ExcelJS from 'exceljs';
import { COLUMNS, MAX_FILE_SIZE, MAX_ROWS, SHEETS, count } from './bulkUploadFormat';
import { nameKey, validateDataset, validateElement } from './submissionFields';

// Bulk upload's Excel files (PRD 6.8): writes the template, reads an uploaded file, and checks what it says. It
// doesn't touch the database: index.js passes in what the repository and the Admin Panel's lists hold.

const LIST_NAMES = {
  datasetTypes: 'Dataset Types',
  divisions: 'Divisions',
  confidentialityLevels: 'Confidentiality Levels',
  dataDomains: 'Data Domains',
  dataTypes: 'Data Types',
};

/** What each list is called in a message, as "… isn't a …". */
const LIST_NOUNS = {
  datasetTypes: 'a dataset type Mata offers',
  divisions: 'a division Mata offers',
  confidentialityLevels: 'a confidentiality level Mata offers',
  dataDomains: 'a data domain Mata offers',
  dataTypes: 'a data type Mata offers',
};

/**
 * The values each list offers, as [{ value, label }]: `label` is what the dropdown shows. `options` and `divisions`
 * are what the Add Metadata form offers.
 */
const listsOf = (options, divisions) => {
  const plain = (names) => names.map((name) => ({ value: name, label: name }));
  return {
    datasetTypes: plain(options.datasetTypes),
    divisions: plain(divisions.filter(({ canOwnData }) => canOwnData).map(({ name }) => name)),
    confidentialityLevels: options.confidentialityLevels,
    dataDomains: plain(options.dataDomains),
    dataTypes: plain(options.dataTypes),
  };
};

// ---------- The template ----------

const INK = 'FF1A1A1A';
const LIME = 'FFA7D129';
const GRAY_50 = 'FFF9FAFB';
const GRAY_200 = 'FFE5E7EB';
const GRAY_600 = 'FF4B5563';
const FONT = 'Arial'; // Manrope isn't on people's computers

const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const line = { style: 'thin', color: { argb: GRAY_200 } };
const boxed = { top: line, left: line, bottom: line, right: line };

const styleHeader = (cell) => {
  cell.font = { name: FONT, size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
  cell.fill = fill(INK);
  cell.alignment = { vertical: 'middle', wrapText: true };
  cell.border = boxed;
};

const README_WIDTH = 30; // Characters in each of its five columns
const STEPS = [
  'Fill in one row per dataset on the Datasets sheet, and one row per new data element on the Data Elements sheet. You can leave one of the two empty.',
  'In the Data Elements column of a dataset, write the names of its data elements, separated by semicolons. Data elements that are already in the Metadata Repository need no row of their own.',
  'Columns marked * are required. Keep the sheet names and the column headers as they are.',
  'Save the file as an Excel workbook (.xlsx) and upload it in Mata. You see everything before it is added.',
];

/** Writes the Read Me sheet. Returns where each list's values are, as { [list]: 'a range of cells' }, for dropdowns. */
const writeReadMe = (sheet, lists) => {
  sheet.columns = Array.from({ length: 5 }, () => ({ width: README_WIDTH }));
  let row = 1;

  const merged = (text, { font = {}, from = 1, to = 5, lines = 1 } = {}) => {
    sheet.mergeCells(row, from, row, to);
    const cell = sheet.getCell(row, from);
    cell.value = text;
    cell.font = { name: FONT, size: 10, color: { argb: INK }, ...font };
    cell.alignment = { vertical: lines > 1 ? 'top' : 'middle', wrapText: true };
    return cell;
  };
  // Excel doesn't fit the height of merged cells to their text, so it is worked out here.
  const linesOf = (text, columns) => Math.max(1, Math.ceil(text.length / (README_WIDTH * columns * 1.15)));
  const heightOf = (lines) => lines * 14 + 8;
  const heading = (text) => {
    row += 1;
    merged(text, { font: { size: 13, bold: true } });
    sheet.getRow(row).height = 24;
    row += 1;
  };

  merged('Mata bulk upload', { font: { size: 18, bold: true } });
  sheet.getRow(row).height = 32;
  row += 1;
  merged('Add many datasets and data elements to the Metadata Repository at once.', { font: { color: { argb: GRAY_600 } } });
  sheet.getRow(row).height = 20;
  row += 1;

  heading('How to fill it in');
  STEPS.forEach((step, index) => {
    const text = `${index + 1}.  ${step}`;
    const lines = linesOf(text, 5);
    merged(text, { lines });
    sheet.getRow(row).height = heightOf(lines);
    row += 1;
  });
  merged(`A file can hold up to ${count(MAX_ROWS.datasets, 'dataset')} and ${count(MAX_ROWS.elements, 'data element')}.`, { font: { color: { argb: GRAY_600 } } });
  sheet.getRow(row).height = heightOf(1);
  row += 1;

  for (const key of ['datasets', 'elements']) {
    heading(`The ${SHEETS[key]} sheet`);
    const write = (values, style) => {
      sheet.mergeCells(row, 3, row, 4);
      values.forEach((value, index) => {
        const cell = sheet.getCell(row, [1, 2, 3, 5][index]);
        cell.value = value;
        style(cell);
      });
    };
    write(['Column', 'Required', 'What to enter', 'Example'], styleHeader);
    sheet.getRow(row).height = 22;
    row += 1;
    for (const column of COLUMNS[key]) {
      const example = column.example ?? (column.list && lists[column.list]?.[0]?.label) ?? '';
      write([column.label, column.required ? 'Yes' : 'No', column.help, example], (cell) => {
        cell.numFmt = '@';
        cell.font = { name: FONT, size: 10, color: { argb: INK }, bold: cell.col === 1 };
        cell.alignment = { vertical: 'top', wrapText: true };
        cell.border = boxed;
      });
      sheet.getRow(row).height = heightOf(Math.max(linesOf(column.help, 2), linesOf(example, 1)));
      row += 1;
    }
  }

  heading('Values you can use');
  merged('The dropdowns offer these. They are the values Mata had when this file was downloaded.', { font: { color: { argb: GRAY_600 } } });
  row += 1;
  const ranges = {};
  Object.entries(LIST_NAMES).forEach(([list, name], index) => {
    const header = sheet.getCell(row, index + 1);
    header.value = name;
    styleHeader(header);
    const values = lists[list];
    (values.length ? values.map(({ label }) => label) : ['None yet']).forEach((label, offset) => {
      const cell = sheet.getCell(row + 1 + offset, index + 1);
      cell.value = label;
      cell.numFmt = '@';
      cell.font = { name: FONT, size: 10, color: { argb: values.length ? INK : GRAY_600 } };
      cell.alignment = { vertical: 'top', wrapText: true };
      cell.border = boxed;
    });
    if (values.length) {
      const letter = sheet.getColumn(index + 1).letter;
      ranges[list] = `'${SHEETS.readMe}'!$${letter}$${row + 1}:$${letter}$${row + values.length}`;
    }
  });
  sheet.getRow(row).height = 22;
  return ranges;
};

/** Writes a sheet to fill in: its column headers, and a dropdown in every column with a list. */
const writeForm = (sheet, key, ranges) => {
  sheet.columns = COLUMNS[key].map(({ width }) => ({
    width,
    // As text, so Excel doesn't turn a length of 18,2 or an example of 00123 into a number or a date.
    style: { numFmt: '@', font: { name: FONT, size: 10, color: { argb: INK } }, alignment: { vertical: 'top', wrapText: true } },
  }));
  COLUMNS[key].forEach(({ label, required, list, many }, index) => {
    const header = sheet.getCell(1, index + 1);
    header.value = required ? `${label} *` : label;
    styleHeader(header);
    if (!required) {
      header.fill = fill(GRAY_50);
      header.font = { ...header.font, color: { argb: INK } };
    }
    const letter = sheet.getColumn(index + 1).letter;
    const cells = `${letter}2:${letter}${MAX_ROWS[key] + 1}`;
    if (list === 'yesNo' || ranges[list]) {
      sheet.dataValidations.add(cells, {
        type: 'list',
        allowBlank: true,
        formulae: [list === 'yesNo' ? '"Yes,No"' : ranges[list]],
        showErrorMessage: true,
        errorStyle: 'stop',
        errorTitle: label,
        error: list === 'yesNo' ? 'Pick Yes or No.' : `Pick a value from the list. The ${SHEETS.readMe} sheet shows them all.`,
      });
    } else if (many) {
      sheet.dataValidations.add(cells, {
        type: 'any', // Only a hint beside the cell
        formulae: [],
        showInputMessage: true,
        promptTitle: label,
        prompt: 'Separate names with semicolons.',
      });
    }
  });
  sheet.getRow(1).height = 28;
};

/** The bulk upload template, as the bytes of an Excel workbook, with the values forms offer now in its dropdowns. */
export async function writeTemplate({ options, divisions }) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Mata';
  const readMe = workbook.addWorksheet(SHEETS.readMe, { properties: { tabColor: { argb: LIME } }, views: [{ showGridLines: false }] });
  const ranges = writeReadMe(readMe, listsOf(options, divisions));
  for (const key of ['datasets', 'elements']) {
    const sheet = workbook.addWorksheet(SHEETS[key], { views: [{ state: 'frozen', xSplit: 1, ySplit: 1 }] });
    writeForm(sheet, key, ranges);
  }
  return workbook.xlsx.writeBuffer();
}

// ---------- Reading an uploaded file ----------

/** A cell as the text a person sees in it, near enough: formulas give their result and dates are YYYY-MM-DD. */
const textOf = (value) => {
  if (value == null) return '';
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString().replace(/T00:00:00\.000Z$/, '').replace('T', ' ').replace(/(\.\d+)?Z$/, '');
  }
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (typeof value !== 'object') return String(value).replace(/\r\n?/g, '\n').trim();
  if (Array.isArray(value.richText)) return textOf(value.richText.map(({ text }) => text).join(''));
  if ('formula' in value || 'sharedFormula' in value) return textOf(value.result);
  if ('text' in value) return textOf(value.text); // A link
  return value.error ? String(value.error) : '';
};

/** A column header or sheet name as it is compared: capitals, spacing and the required mark don't count. */
const headerKey = (text) => nameKey(text.replace(/\*\s*$/, ''));

/**
 * The filled-in rows of one sheet: { rows, extraColumns }. Each row is { row, cells }, `row` being its number in Excel
 * and `cells` the text of each column by field. `extraColumns` names the columns Mata doesn't know, which it leaves out.
 */
const readSheet = (workbook, key) => {
  const sheet = workbook.worksheets.find(({ name }) => headerKey(name) === headerKey(SHEETS[key]));
  if (!sheet) throw new Error(`This file has no ${SHEETS[key]} sheet. Download the template again and copy your rows into it.`);

  const columns = new Map();
  const extraColumns = [];
  sheet.getRow(1).eachCell((cell, number) => {
    const header = textOf(cell.value);
    const column = COLUMNS[key].find(({ label }) => headerKey(label) === headerKey(header));
    if (column && !columns.has(column)) columns.set(column, number);
    else if (header) extraColumns.push(header);
  });
  const missing = COLUMNS[key].filter((column) => !columns.has(column) && !column.mayBeMissing).map(({ label }) => label);
  if (missing.length) {
    throw new Error(
      `The first row of the ${SHEETS[key]} sheet has no ${missing.length > 3 ? `${missing.slice(0, 3).join(', ')} and ${missing.length - 3} more` : missing.join(', ')} ${missing.length === 1 ? 'column' : 'columns'}. Download the template again and copy your rows into it.`,
    );
  }

  const rows = [];
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const cells = Object.fromEntries([...columns].map(([{ field }, index]) => [field, textOf(row.getCell(index).value)]));
    if (Object.values(cells).some(Boolean)) rows.push({ row: number, cells });
  });
  if (rows.length > MAX_ROWS[key]) {
    throw new Error(
      `The ${SHEETS[key]} sheet has ${rows.length.toLocaleString('en-US')} rows, and a file can have up to ${MAX_ROWS[key].toLocaleString('en-US')}. Split it into smaller files.`,
    );
  }
  return { rows, extraColumns };
};

/** Reads an uploaded workbook's rows as text: { datasets, elements }, each as readSheet gives it. Throws what is wrong. */
export async function readWorkbook(data) {
  if (!data?.byteLength) throw new Error('This file is empty. Choose the template you filled in.');
  if (data.byteLength > MAX_FILE_SIZE) throw new Error(`This file is larger than ${MAX_FILE_SIZE / 1024 / 1024} MB. Split it into smaller files.`);
  const workbook = new ExcelJS.Workbook();
  try {
    // Only the cells matter, and a dropdown is slow to read: it is kept once per cell.
    await workbook.xlsx.load(data, { ignoreNodes: ['dataValidations', 'conditionalFormatting', 'extLst'] });
  } catch {
    throw new Error('Mata can’t read this file. Save it as an Excel workbook (.xlsx) without a password, then upload it again.');
  }
  const sheets = { datasets: readSheet(workbook, 'datasets'), elements: readSheet(workbook, 'elements') };
  if (!sheets.datasets.rows.length && !sheets.elements.rows.length) {
    throw new Error('There are no rows in this file yet. Fill in the Datasets or the Data Elements sheet, then upload it again.');
  }
  return sheets;
}

// ---------- Checking it ----------

/** The names in a cell that holds several, each once. */
const namesIn = (text) => {
  const names = new Map();
  for (const name of text.split(/[;\n]/).map((part) => part.trim()).filter(Boolean)) {
    if (!names.has(nameKey(name))) names.set(nameKey(name), name);
  }
  return [...names.values()];
};

/** A row's cells as the Add Metadata form holds them, and the problems with the values picked from a list, by field. */
const formOf = (key, cells, lists) => {
  const form = {};
  const errors = {};
  for (const { field, list, many } of COLUMNS[key]) {
    const text = cells[field] ?? ''; // A column the file leaves out has no cell
    if (list === 'yesNo') {
      const answer = nameKey(text);
      form[field] = ['yes', 'true'].includes(answer) ? true : ['no', 'false'].includes(answer) ? false : null;
      if (text && form[field] === null) errors[field] = `“${text}” isn’t an answer. Write Yes or No.`;
    } else if (list) {
      const found = lists[list].find(({ value, label }) => [value, label].some((each) => nameKey(each) === nameKey(text)));
      form[field] = found?.value ?? '';
      if (text && !found) errors[field] = `“${text}” isn’t ${LIST_NOUNS[list]}. Pick one from the dropdown.`;
    } else {
      form[field] = many ? namesIn(text) : text;
    }
  }
  return { form, errors };
};

/** A row's problems as [{ column, message }], in the order of the columns. */
const problemsOf = (key, errors) =>
  COLUMNS[key].filter(({ field }) => errors[field]).map(({ field, label }) => ({ column: label, message: errors[field] }));

/**
 * Checks an uploaded file's rows with the rules of Add Metadata (PRD 6.3, AP-49), and returns them as forms, for the
 * preview and for saving: { datasets, elements }.
 *
 * Each dataset is { row, form, problems, notes }, its `form.elements` being [{ name, isNew, id }]: `isNew` ones have a
 * row of their own in the file, the others are in the repository, with their `id`. Each data element is { row, form,
 * problems, notes, usedIn }, `usedIn` being the titles of the file's datasets that list it. `notes` are things to look
 * at that don't stop the upload. `repository` is { elements: [{ id, name, archived }], datasetTitles, archivedTitles }:
 * an archived data element keeps its name but can't be listed (AP-54), and archived titles are only pointed out.
 */
export function checkRows(sheets, { options, divisions, repository }) {
  const lists = listsOf(options, divisions);
  const inRepository = new Map(repository.elements.map((element) => [nameKey(element.name), element]));
  const titles = new Set(repository.datasetTitles.map(nameKey));
  const archivedTitles = new Set((repository.archivedTitles ?? []).map(nameKey));

  const newElements = new Map(); // Name key → the first row with that name
  const elements = sheets.elements.rows.map(({ row, cells }) => {
    const { form, errors } = formOf('elements', cells, lists);
    const key = nameKey(form.name);
    const first = newElements.get(key);
    const all = { ...validateElement(form), ...errors };
    if (key && inRepository.get(key)?.archived) {
      all.name = `A data element called ${inRepository.get(key).name} is already in the repository, but it is archived. Unarchive it in Archive Metadata, or choose another name.`;
    } else if (key && inRepository.has(key)) {
      all.name = `A data element called ${inRepository.get(key).name} is already in the repository. Remove this row: datasets can still list it by name.`;
    } else if (key && first) {
      all.name = `Row ${first.row} has the same name. Give each data element its own name, or remove one row.`;
    }
    const element = { row, form, problems: problemsOf('elements', all), notes: [], usedIn: [] };
    if (key && !first) newElements.set(key, element);
    return element;
  });

  const seenTitles = new Map();
  const datasets = sheets.datasets.rows.map(({ row, cells }) => {
    const { form, errors } = formOf('datasets', cells, lists);
    const all = { ...validateDataset(form), ...errors };

    const unknown = [];
    const archived = [];
    form.elements = form.elements.map((name) => {
      const existing = inRepository.get(nameKey(name));
      if (existing?.archived) archived.push(existing.name);
      if (existing) return { name: existing.name, isNew: false, id: existing.id };
      const created = newElements.get(nameKey(name));
      if (!created) {
        unknown.push(name);
        return { name, isNew: false, isMissing: true };
      }
      created.usedIn.push(form.title);
      return { name: created.form.name, isNew: true };
    });
    if (form.elements.length === 0) all.elements = 'List at least one data element.';
    else if (archived.length) {
      all.elements = `${archived.map((name) => `“${name}”`).join(', ')} ${archived.length === 1 ? 'is' : 'are'} archived, so no dataset can list ${archived.length === 1 ? 'it' : 'them'}. Unarchive ${archived.length === 1 ? 'it' : 'them'} in Archive Metadata, or take ${archived.length === 1 ? 'it' : 'them'} out of this dataset.`;
    } else if (unknown.length) {
      const commas = unknown.some((name) => name.includes(',')) ? ' Separate names with semicolons, not commas.' : '';
      all.elements = `${unknown.map((name) => `“${name}”`).join(', ')} ${unknown.length === 1 ? 'is' : 'are'} neither on the ${SHEETS.elements} sheet nor in the repository. Add a row for ${unknown.length === 1 ? 'it' : 'each'}, or fix the name.${commas}`;
    }

    // Two datasets may share a title, so this only says so: it is how the same file uploaded twice looks.
    const notes = [];
    const key = nameKey(form.title);
    if (key && titles.has(key)) notes.push('A dataset with this title is already in the repository. This adds another one.');
    else if (key && archivedTitles.has(key)) notes.push('An archived dataset has this title. This adds another one.');
    else if (key && seenTitles.has(key)) notes.push(`Row ${seenTitles.get(key)} has the same title. Both are added.`);
    if (key && !seenTitles.has(key)) seenTitles.set(key, row);
    return { row, form, problems: problemsOf('datasets', all), notes };
  });

  return { datasets, elements };
}
