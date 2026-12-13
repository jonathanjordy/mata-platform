// What an edit did to an item of a submission (PRD AP-37). Added and changed items need a look; the rest don't.
// `new` is a data element created during the edit and `added` one picked from the repository: both read Added, since
// the New tag already marks data elements that aren't in the repository.
const LABELS = {
  new: 'Added',
  added: 'Added',
  changed: 'Changed',
  unchanged: 'Unchanged',
  removed: 'Removed',
};

const ChangeTag = ({ change }) => (
  <span
    className={`inline-block px-2 py-0.5 bg-white border rounded text-xs font-medium ${
      ['new', 'added', 'changed'].includes(change)
        ? 'border-[#A7D129] text-[#5A7416]'
        : change === 'removed'
          ? 'border-gray-200 text-destructive'
          : 'border-gray-200 text-gray-600'
    }`}
    data-testid={`change-tag-${change}`}
  >
    {LABELS[change]}
  </span>
);

export default ChangeTag;
