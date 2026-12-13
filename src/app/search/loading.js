// Shown while a search runs: the results page in outline, so nothing jumps when the results arrive.
const Bar = ({ className }) => <div className={`rounded-lg bg-gray-100 ${className}`} />;

export default function SearchLoading() {
  return (
    <div className="min-h-screen bg-white" data-testid="search-loading" aria-busy="true" aria-label="Searching">
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-8 md:px-12 py-6">
          <Bar className="h-12" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-8 md:px-12 py-8 motion-safe:animate-pulse">
        <Bar className="w-48 h-5 mb-4" />
        <div>
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-6">
                <Bar className="w-2/5 h-7" />
                <Bar className="mt-3 h-5" />
                <Bar className="mt-2 w-3/4 h-5" />
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-4">
                  <Bar className="h-10" />
                  <Bar className="h-10" />
                  <Bar className="h-10" />
                  <Bar className="h-10" />
                  <Bar className="h-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
