/** Marks a data element that was created in the submission form and is not in the repository yet. */
const NewElementTag = ({ testId }) => (
  <span
    className="inline-block px-2 py-0.5 bg-white border border-[#A7D129] rounded text-xs font-medium text-[#5A7416]"
    data-testid={testId}
  >
    New
  </span>
);

export default NewElementTag;
