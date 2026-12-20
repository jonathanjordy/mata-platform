/** What a field shows when nothing was filled in, as the design system's pop-up pattern names it. */
export const NotSet = () => <span className="text-gray-500">Not set</span>;

const isEmpty = (value) =>
  value === null || value === undefined || value === false || (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.every(isEmpty));

/** A code value, such as an example or a formula, in its gray box; Not set when it is empty, never an empty box. */
export const CodeValue = ({ children }) =>
  isEmpty(children) ? (
    <NotSet />
  ) : (
    <code className="inline-block max-w-full px-3 py-1 bg-gray-50 rounded-lg border border-gray-200 break-words">{children}</code>
  );

/** A label with its value under it. Use inside a <dl>. An empty value shows Not set, so a field never looks broken. */
const Field = ({ label, className = '', children }) => (
  <div className={`min-w-0 ${className}`}>
    <dt className="text-xs font-medium text-gray-500 mb-1">{label}</dt>
    <dd className="text-sm text-gray-900 leading-relaxed break-words">{isEmpty(children) ? <NotSet /> : children}</dd>
  </div>
);

export default Field;
