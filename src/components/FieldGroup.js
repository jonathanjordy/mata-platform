/** A named group of Fields inside a card, set apart from the one above it by a line. `action` sits beside the title. */
const FieldGroup = ({ title, action, testId, children }) => (
  <section className="mt-6 pt-6 border-t border-gray-200" data-testid={testId}>
    <div className="flex items-center justify-between gap-4 mb-4">
      <h2 className="text-base font-semibold text-[#1A1A1A]">{title}</h2>
      {action}
    </div>
    <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-4">{children}</dl>
  </section>
);

export default FieldGroup;
