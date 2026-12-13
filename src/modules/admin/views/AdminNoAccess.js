import { KeyRound } from 'lucide-react';

/** AD-1: what someone who isn't a platform administrator sees instead of the Admin Panel. */
const AdminNoAccess = ({ administrators }) => (
  <div className="min-h-[calc(100dvh-4rem)] px-6 py-8 md:p-12 bg-white" data-testid="admin-no-access">
    <div className="max-w-xl mx-auto mt-12 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl">
      <KeyRound className="w-6 h-6 text-gray-500" aria-hidden="true" />
      <h1 className="mt-4 text-2xl font-semibold text-[#1A1A1A]">Only platform administrators can open the Admin Panel</h1>
      <p className="mt-2 text-base leading-relaxed text-gray-600">
        Ask one of them to change a setting for you: {administrators.join(', ')}.
      </p>
      <p className="mt-4 text-sm leading-relaxed text-gray-500">
        Until GAMMA has a login, pick one of them in the yellow switcher in the header to try the Admin Panel.
      </p>
    </div>
  </div>
);

export default AdminNoAccess;
