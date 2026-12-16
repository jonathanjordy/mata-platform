import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';

const TITLES = {
  development: () => 'Edit Metadata is still under development',
  role: () => 'You can’t edit metadata',
  submit: () => 'You can’t add metadata',
  waiting: (name) => `${name} is already being changed`,
};

/**
 * Shown instead of an edit page when the edit can't start (PRD 6.2): `reason` is 'development' while editing is
 * switched off, 'role' when the person can't edit metadata, 'submit' when they can't add it through Add Metadata
 * (PRD 4.1), or 'waiting' when `ticketId` already holds changes to it.
 */
const EditUnavailable = ({ name, kind, reason, ticketId, backHref }) => (
  <div className="min-h-screen bg-[#FAFAFA]" data-testid="edit-unavailable-page">
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <Lock className="w-8 h-8 text-gray-500" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-semibold text-[#1A1A1A]">
          {TITLES[reason](name)}
        </h1>
        <p className="mt-2 text-base leading-relaxed text-gray-600" data-testid="edit-unavailable-reason">
          {reason === 'development' ? (
            <>You can’t edit a {kind} yet. {name} stays as it is in the Metadata Repository.</>
          ) : reason === 'submit' ? (
            <>
              Only data stewards, data owners, metadata specialists and platform administrators can add datasets and data
              elements. Ask the data steward of your division to add it, or a platform administrator if you should have one
              of those roles.
            </>
          ) : reason === 'role' ? (
            <>
              Only data stewards, data owners, metadata specialists and platform administrators can edit a {kind}. Ask the
              data steward of the division that owns {name}, or a platform administrator if you should have one of those
              roles.
            </>
          ) : (
            <>
              Changes to {name} are waiting for approval in{' '}
              <Link
                href={`/approval-management/${ticketId}`}
                className="font-semibold text-[#1A1A1A] whitespace-nowrap underline decoration-[#A7D129] decoration-2 underline-offset-4"
                data-testid="waiting-ticket-link"
              >
                {ticketId}
              </Link>
              . A new edit can start once that ticket is approved or archived.
            </>
          )}
        </p>
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 h-11 mt-8 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 transition-colors"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to {name}
        </Link>
      </div>
    </div>
  </div>
);

export default EditUnavailable;
