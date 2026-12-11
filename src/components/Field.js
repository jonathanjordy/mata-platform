/** A label with its value under it. Use inside a <dl>. */
const Field = ({ label, className = '', children }) => (
  <div className={`min-w-0 ${className}`}>
    <dt className="text-xs font-medium text-gray-500 mb-1">{label}</dt>
    <dd className="text-sm text-gray-900 leading-relaxed break-words">{children}</dd>
  </div>
);

export default Field;
