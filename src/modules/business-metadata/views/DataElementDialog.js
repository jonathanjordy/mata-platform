import { Eye } from 'lucide-react';
import DataElementPeek from '@/components/DataElementPeek';

/** An eye button that opens everything known about one data element of the submission form. */
const DataElementDialog = ({ element }) => (
  <DataElementPeek
    element={element}
    trigger={
      <button
        type="button"
        className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
        aria-label={`View ${element.name}`}
        data-testid={`view-element-${element.id}`}
      >
        <Eye className="w-5 h-5" />
      </button>
    }
  />
);

export default DataElementDialog;
