import React, { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { ArrowLeft, Search, Settings, Link2, Download, ChevronLeft, ChevronRight, Globe, Cpu, Database, Layers, ChevronDown, ChevronUp, ZoomIn, ZoomOut, Maximize, Activity, CheckCircle2, AlertTriangle, Clock, User, Hash, Calendar } from 'lucide-react';
import { dataSamples, tableDataQualityData, defaultDataQualityData, tableLineageData, defaultLineageData, tableProfileData, defaultTableProfileData } from '../data/mockData';

const tableDetailData = {
  'cat-001': { name: 'customer_account', source: 'core-banking-db / production / public', schema: 'public', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-002': { name: 'transaction_history', source: 'core-banking-db / production / public', schema: 'public', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-004': { name: 'loan_portfolio', source: 'loan-system-db / production / loan', schema: 'loan', database: 'loan-system-db', dbType: 'mssql', dbIp: '10.120.8.44:1433', lastScanned: '06 Feb 2025, 11:30 PM', lastScannedBy: 'admin.dba' },
  'cat-005': { name: 'daily_treasury_position', source: 'dw-enterprise / warehouse / finance', schema: 'finance', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
  'cat-007': { name: 'fraud_alert_signals', source: 'fraud-detection / realtime / alerts', schema: 'alerts', database: 'fraud-detection', dbType: 'postgresql', dbIp: '10.120.9.15:5432', lastScanned: '07 Feb 2025, 03:45 AM', lastScannedBy: 'scheduler-svc' },
  'cat-012': { name: 'regulatory_capital', source: 'dw-enterprise / warehouse / finance', schema: 'finance', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
  'cat-013': { name: 'customer_due_diligence', source: 'kyc-platform / compliance / screening', schema: 'screening', database: 'kyc-platform', dbType: 'oracle', dbIp: '10.120.7.30:1521', lastScanned: '05 Feb 2025, 09:00 PM', lastScannedBy: 'admin.dba' },
  'cat-017': { name: 'collateral_registry', source: 'loan-system-db / production / loan', schema: 'loan', database: 'loan-system-db', dbType: 'mssql', dbIp: '10.120.8.44:1433', lastScanned: '06 Feb 2025, 11:30 PM', lastScannedBy: 'admin.dba' },
  'cat-018': { name: 'employee_master', source: 'core-banking-db / production / hr', schema: 'hr', database: 'core-banking-db', dbType: 'postgresql', dbIp: '10.120.5.21:5432', lastScanned: '07 Feb 2025, 02:15 AM', lastScannedBy: 'scheduler-svc' },
  'cat-020': { name: 'campaign_performance', source: 'dw-enterprise / warehouse / marketing', schema: 'marketing', database: 'dw-enterprise', dbType: 'postgresql', dbIp: '10.120.6.10:5432', lastScanned: '07 Feb 2025, 01:00 AM', lastScannedBy: 'scheduler-svc' },
};

const dbLogos = {
  postgresql: { label: 'PostgreSQL', color: 'bg-blue-100 text-blue-800 border-blue-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  mssql: { label: 'Microsoft SQL Server', color: 'bg-red-50 text-red-700 border-red-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg' },
  oracle: { label: 'Oracle Database', color: 'bg-orange-50 text-orange-700 border-orange-200', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/oracle/oracle-original.svg' },
};

const attributeData = [
  { name: 'employee_id', type: 'Numeric', description: 'Identifier unik karyawan.', tags: ['PII'], glossary: 'Employee ID' },
  { name: 'employee_name', type: 'Varchar', description: 'Nama lengkap karyawan sesuai dokumen resmi.', tags: ['PII'], glossary: 'Employee Name' },
  { name: 'employee_address', type: 'Varchar', description: 'Alamat tempat tinggal karyawan yang terdaftar.', tags: ['PII'], glossary: '' },
  { name: 'title_id', type: 'Numeric', description: 'Kode referensi jabatan karyawan.', tags: [], glossary: 'Job Title' },
  { name: 'gender', type: 'Varchar', description: 'Jenis kelamin karyawan (M/F).', tags: ['PII'], glossary: '' },
  { name: 'date_of_birth', type: 'Date', description: 'Tanggal lahir karyawan.', tags: ['PII'], glossary: 'Date of Birth' },
  { name: 'branch_code', type: 'Varchar', description: 'Kode cabang tempat karyawan ditugaskan.', tags: [], glossary: 'Branch Code' },
  { name: 'hire_date', type: 'Date', description: 'Tanggal karyawan mulai bekerja.', tags: [], glossary: '' },
  { name: 'status', type: 'Varchar', description: 'Status aktif atau non-aktif karyawan.', tags: [], glossary: 'Employee Status' },
];

const profilingData = [
  { name: 'employee_id', dataType: 'int8', nullPct: 0, uniquePct: 100, distinctPct: 100, valueCount: 576, tests: 2, status: 'Passed' },
  { name: 'employee_name', dataType: 'varchar', nullPct: 0, uniquePct: 98, distinctPct: 98, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'employee_address', dataType: 'varchar', nullPct: 5, uniquePct: 95, distinctPct: 92, valueCount: 547, tests: 1, status: 'Warning' },
  { name: 'title_id', dataType: 'int4', nullPct: 0, uniquePct: 3, distinctPct: 3, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'gender', dataType: 'varchar', nullPct: 0, uniquePct: 0, distinctPct: 0, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'date_of_birth', dataType: 'date', nullPct: 2, uniquePct: 87, distinctPct: 85, valueCount: 564, tests: 2, status: 'Passed' },
  { name: 'branch_code', dataType: 'varchar', nullPct: 0, uniquePct: 5, distinctPct: 5, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'hire_date', dataType: 'date', nullPct: 0, uniquePct: 62, distinctPct: 60, valueCount: 576, tests: 1, status: 'Passed' },
  { name: 'status', dataType: 'varchar', nullPct: 0, uniquePct: 0, distinctPct: 0, valueCount: 576, tests: 1, status: 'Passed' },
];

const tabs = ['Attribute', 'Data Sample', 'Profiling', 'Data Quality', 'Lineage', 'General Information'];

const ProgressBar = ({ value }) => (
  <div className="flex items-center gap-2 min-w-[120px]">
    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full bg-[#A7D129] transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
    <span className="text-xs text-gray-600 w-10 text-right">{value}%</span>
  </div>
);

const EMPTY_ARRAY = [];

const DataSampleView = ({ tableName }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const rawData = dataSamples[tableName] || EMPTY_ARRAY;


  const filteredData = useMemo(() => {
    if (!searchQuery) return rawData;
    const q = searchQuery.toLowerCase();
    return rawData.filter(row =>
      Object.values(row).some(val => 
        String(val).toLowerCase().includes(q)
      )
    );
  }, [rawData, searchQuery]);

  const totalPages = Math.ceil(filteredData.length / pageSize);
  
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, pageSize]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredData.slice(startIndex, startIndex + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const headers = useMemo(() => {
    if (rawData.length === 0) return [];
    return Object.keys(rawData[0]);
  }, [rawData]);

  const formatCell = (val, header) => {
    if (typeof val === 'number') {
      if (header.toLowerCase().includes('balance') || header.toLowerCase().includes('amount') || header.toLowerCase().includes('nominal') || header.toLowerCase().includes('budget') || header.toLowerCase().includes('value')) {
        return new Intl.NumberFormat('en-US', { style: 'decimal', minimumFractionDigits: 2 }).format(val);
      }
      return val;
    }
    return String(val);
  };

  const downloadCSV = () => {
    if (filteredData.length === 0) return;
    
    const csvHeaders = headers.join(',');
    const csvRows = filteredData.map(row => 
      headers.map(header => {
        const value = row[header] === null || row[header] === undefined ? '' : String(row[header]);
        const escaped = value.replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    );
    const csvContent = "data:text/csv;charset=utf-8," + [csvHeaders, ...csvRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${tableName}_sample.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (rawData.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-16 text-center shadow-[0_2px_8px_rgba(0,0,0,0.04)]" data-testid="data-sample-empty">
        <h3 className="text-xl font-bold text-[#1A1A1A] mb-2">No Sample Data Available</h3>
        <p className="text-sm text-gray-400">There is no sample data configured for database resource "{tableName}".</p>
      </div>
    );
  }

  return (
    <div data-testid="data-sample-tab-content" className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#1A1A1A]">Data Sample Preview</h3>
          <p className="text-xs text-gray-400 mt-1">Showing top {rawData.length} sample rows based on the '{tableName}' resource</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sample data..."
              className="w-full h-12 pl-9 pr-4 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-all"
              data-testid="data-sample-search-input"
            />
          </div>

          <div className="relative h-12">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-all cursor-pointer"
              data-testid="data-sample-size-select"
            >
              <option value={10}>Show 10 rows</option>
              <option value={25}>Show 25 rows</option>
              <option value={50}>Show 50 rows</option>
            </select>
          </div>

          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 h-12 bg-white border border-gray-200 text-[#1A1A1A] hover:bg-gray-50 rounded-lg text-sm font-semibold transition-all hover:border-[#A7D129] focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
            data-testid="data-sample-download-button"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="data-sample-table">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/80">
                {headers.map(header => (
                  <th
                    key={header}
                    className="text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-5 py-3.5"
                  >
                    {header.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, rowIndex) => (
                <tr
                  key={rowIndex}
                  className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors"
                >
                  {headers.map(header => {
                    const value = row[header];
                    const isNum = typeof value === 'number';
                    const isId = header.toLowerCase().includes('id') || header.toLowerCase().includes('number') || header.toLowerCase().includes('code');
                    
                    return (
                      <td
                        key={header}
                        className={`px-5 py-4 text-sm text-gray-600 ${isNum ? 'font-mono' : ''} ${isId ? 'font-mono text-xs font-semibold' : ''}`}
                      >
                        {formatCell(value, header)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {paginatedData.length === 0 && (
                <tr>
                  <td colSpan={headers.length} className="px-5 py-16 text-center text-sm text-gray-400 bg-white">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-gray-500">
            Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, filteredData.length)} of {filteredData.length} entries
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              data-testid="data-sample-prev"
            >
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === page
                    ? 'bg-[#A7D129] text-[#1A1A1A] font-semibold'
                    : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
                data-testid={`data-sample-page-${page}`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              data-testid="data-sample-next"
            >
              <ChevronRight className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const renderNodeLogo = (logoName) => {
  switch (logoName) {
    case 'postgres':
      return <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" alt="PostgreSQL" className="w-5 h-5" />;
    case 'globe':
      return <Globe className="w-5 h-5 text-blue-500" />;
    case 'cpu':
      return <Cpu className="w-5 h-5 text-purple-500" />;
    case 'layers':
      return <Layers className="w-5 h-5 text-indigo-500" />;
    default:
      return <Database className="w-5 h-5 text-gray-500" />;
  }
};

const LineageView = ({ tableId }) => {
  const [nodes, setNodes] = useState([]);
  const [draggedNode, setDraggedNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [expandedNodes, setExpandedNodes] = useState({});

  // Panning & Zooming State
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 80, y: 120 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const initialData = tableLineageData[tableId] || defaultLineageData;
    setNodes(initialData.nodes);
    // Reset view position for the new tableId
    setZoom(0.85);
    setPan({ x: 80, y: 120 });
  }, [tableId]);

  const toggleNodeExpand = (nodeId) => {
    setExpandedNodes(prev => ({
      ...prev,
      [nodeId]: !prev[nodeId]
    }));
  };

  const handleMouseDown = (e, node) => {
    e.stopPropagation();
    if (e.target.closest('.no-drag')) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    setDraggedNode(node.id);
    setDragOffset({
      x: (e.clientX - rect.left) / zoom,
      y: (e.clientY - rect.top) / zoom
    });
  };

  const handleCanvasMouseDown = (e) => {
    // If clicking on a node or control UI, ignore panning
    if (e.target.closest('[data-testid^="lineage-node-"]') || e.target.closest('.no-pan')) return;
    
    setIsPanning(true);
    setPanStart({
      x: e.clientX - pan.x,
      y: e.clientY - pan.y
    });
  };

  const handleMouseMove = (e) => {
    if (draggedNode) {
      const canvas = e.currentTarget;
      const canvasRect = canvas.getBoundingClientRect();
      
      let newX = (e.clientX - canvasRect.left - pan.x) / zoom - dragOffset.x;
      let newY = (e.clientY - canvasRect.top - pan.y) / zoom - dragOffset.y;
      
      // Bounds check in virtual coordinates
      newX = Math.max(10, Math.min(3000 - 270, newX));
      newY = Math.max(10, Math.min(2000 - 120, newY));
      
      setNodes(prev => prev.map(n => n.id === draggedNode ? { ...n, x: newX, y: newY } : n));
    } else if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
    setIsPanning(false);
  };

  const handleZoomIn = () => setZoom(z => Math.min(1.5, z + 0.1));
  const handleZoomOut = () => setZoom(z => Math.max(0.4, z - 0.1));
  const handleZoomReset = () => {
    setZoom(0.85);
    setPan({ x: 80, y: 120 });
  };

  // Get current edges
  const initialData = tableLineageData[tableId] || defaultLineageData;
  const edges = initialData.edges;

  return (
    <div data-testid="lineage-tab-content" className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#1A1A1A]">Data Lineage Flow</h3>
          <p className="text-xs text-gray-400 mt-1">
            Visualizing data processing pipelines and tables. Drag nodes to customize layout, pan background to roam, use controls to zoom.
          </p>
        </div>
      </div>

      <div
        className="w-full h-[600px] border border-gray-200 rounded-xl relative overflow-hidden bg-[#FAFAFA] shadow-[0_2px_8px_rgba(0,0,0,0.02)] select-none cursor-grab"
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          cursor: isPanning ? 'grabbing' : 'grab'
        }}
        data-testid="lineage-canvas"
      >
        {/* Floating Zoom Controls */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2 bg-white border border-gray-200 rounded-lg p-1.5 shadow-md no-pan">
          <button
            onClick={handleZoomIn}
            className="p-1.5 text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-100 rounded transition-colors focus:ring-2 focus:ring-[#A7D129] focus:outline-none"
            title="Zoom In"
            data-testid="lineage-zoom-in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-100 rounded transition-colors focus:ring-2 focus:ring-[#A7D129] focus:outline-none"
            title="Zoom Out"
            data-testid="lineage-zoom-out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-gray-400 px-1 select-none min-w-[36px] text-center font-mono">
            {Math.round(zoom * 100)}%
          </span>
          <div className="h-4 w-[1px] bg-gray-200 mx-1" />
          <button
            onClick={handleZoomReset}
            className="p-1.5 text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-100 rounded transition-colors focus:ring-2 focus:ring-[#A7D129] focus:outline-none flex items-center gap-1 text-[11px] font-semibold"
            title="Reset View"
            data-testid="lineage-zoom-reset"
          >
            <Maximize className="w-4 h-4" />
            Fit
          </button>
        </div>

        {/* Moveable & Zoomable container space */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: '3000px',
            height: '2000px',
            position: 'absolute',
            top: 0,
            left: 0,
            backgroundImage: 'radial-gradient(#E5E5E5 1.5px, transparent 1.5px)',
            backgroundSize: '20px 20px'
          }}
        >
          {/* SVG connection lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 2 L 8 5 L 0 8 z" fill="#737373" />
              </marker>
            </defs>
            {edges.map((edge, idx) => {
              const sourceNode = nodes.find(n => n.id === edge.from);
              const targetNode = nodes.find(n => n.id === edge.to);

              if (!sourceNode || !targetNode) return null;

              // Compute connection points (header center right & center left)
              const sourceX = sourceNode.x + 256;
              const sourceY = sourceNode.y + 32;
              const targetX = targetNode.x;
              const targetY = targetNode.y + 32;

              const dx = Math.abs(targetX - sourceX) * 0.4;
              const pathD = `M ${sourceX} ${sourceY} C ${sourceX + dx} ${sourceY}, ${targetX - dx} ${targetY}, ${targetX} ${targetY}`;

              return (
                <path
                  key={`${edge.from}-${edge.to}-${idx}`}
                  d={pathD}
                  fill="none"
                  stroke="#A3A3A3"
                  strokeWidth="2"
                  markerEnd="url(#arrow)"
                  className="transition-all duration-75"
                />
              );
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => {
            const isMainNode = node.id.includes('customer-account') || node.id.includes('txn-history') || node.id.includes('target-table');
            
            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleMouseDown(e, node)}
                className={`absolute bg-white border rounded-xl overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_6px_16px_rgba(0,0,0,0.08)] transition-shadow ${
                  draggedNode === node.id 
                    ? 'border-[#A7D129] ring-2 ring-[#A7D129]/20' 
                    : isMainNode 
                    ? 'border-gray-400 ring-1 ring-gray-100'
                    : 'border-gray-200'
                }`}
                style={{
                  left: `${node.x}px`,
                  top: `${node.y}px`,
                  width: '256px',
                  cursor: draggedNode === node.id ? 'grabbing' : 'grab',
                  zIndex: draggedNode === node.id ? 20 : 10
                }}
                data-testid={`lineage-node-${node.id}`}
              >
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 select-none">
                  <div className="flex-shrink-0">
                    {renderNodeLogo(node.logo)}
                  </div>
                  <div className="overflow-hidden flex-grow font-semibold">
                    <h4 className="text-sm font-bold text-[#1A1A1A] truncate">{node.label}</h4>
                    <p className="text-[10px] text-gray-400 font-medium truncate uppercase tracking-wider">{node.system}</p>
                  </div>
                </div>

                {node.columns && (
                  <div className="border-t border-gray-50 px-4 py-2 bg-gray-50/20 no-drag">
                    <button
                      onClick={() => toggleNodeExpand(node.id)}
                      className="w-full flex items-center justify-between text-[11px] font-bold text-gray-400 hover:text-[#1A1A1A] py-1 transition-colors focus:outline-none"
                      data-testid={`node-expand-${node.id}`}
                    >
                      <span>{node.columns.length} Attributes</span>
                      {expandedNodes[node.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    
                    {expandedNodes[node.id] && (
                      <ul className="mt-2 mb-1 space-y-1.5 max-h-40 overflow-y-auto pr-1 border-t border-gray-100/50 pt-2 select-text" data-testid={`node-columns-${node.id}`}>
                        {node.columns.map(col => (
                          <li key={col} className="text-xs text-gray-600 font-mono flex items-center gap-2 py-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#A7D129]" />
                            <span className="truncate">{col}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const TableDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Attribute');
  const [attrSearch, setAttrSearch] = useState('');
  const [profileToggle, setProfileToggle] = useState('table');

  const detail = tableDetailData[id] || { name: id, source: 'unknown' };
  const prof = tableProfileData[id] || defaultTableProfileData;

  const filteredAttrs = attributeData.filter(a =>
    a.name.toLowerCase().includes(attrSearch.toLowerCase()) ||
    a.description.toLowerCase().includes(attrSearch.toLowerCase())
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50/50" data-testid="table-detail-page">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Back Button */}
          <div className="mb-6">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all"
              data-testid="back-to-catalog"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Data Catalog
            </Link>
          </div>

          {/* Header */}
          <div className="mb-1">
            <p className="text-xs text-gray-400 font-mono mb-1">{detail.source}</p>
            <h1 className="text-3xl font-bold text-[#1A1A1A]" data-testid="table-detail-title">{detail.name}</h1>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200 mt-6 mb-8">
            <div className="flex gap-8" data-testid="table-detail-tabs">
              {tabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-medium transition-colors relative ${
                    activeTab === tab
                      ? 'text-[#1A1A1A] font-semibold'
                      : 'text-gray-400 hover:text-gray-600'
                  }`}
                  data-testid={`tab-${tab.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {tab}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#A7D129] rounded-t" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'Attribute' && (
            <div data-testid="attribute-tab-content">
              {/* Controls */}
              <div className="flex items-center justify-between mb-5">
                <p className="text-sm text-gray-400 italic">Contains {attributeData.length} Attributes</p>
                <div className="relative w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={attrSearch}
                    onChange={(e) => setAttrSearch(e.target.value)}
                    placeholder="Search for attribute"
                    className="w-full h-10 pl-9 pr-4 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
                    data-testid="attribute-search-input"
                  />
                </div>
              </div>

              {/* Attribute Table */}
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full" data-testid="attribute-table">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50/80">
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Nama</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Type</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Description</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Tags</th>
                      <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Glossary</th>
                      <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttrs.map((attr, i) => (
                      <tr key={attr.name} className={`border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors`}>
                        <td className="px-5 py-4 text-sm font-medium text-[#1A1A1A] font-mono">{attr.name}</td>
                        <td className="px-5 py-4">
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono">{attr.type}</span>
                        </td>
                        <td className="px-5 py-4 text-sm text-gray-500 max-w-xs">{attr.description}</td>
                        <td className="px-5 py-4">
                          <div className="flex gap-1">
                            {attr.tags.length > 0 ? attr.tags.map(t => (
                              <span key={t} className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs font-medium text-gray-600">{t}</span>
                            )) : (
                              <span className="text-xs text-gray-300">—</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {attr.glossary ? (
                            <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-700">{attr.glossary}</span>
                          ) : (
                            <button className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-gray-400 border border-dashed border-gray-300 rounded-lg hover:border-[#A7D129] hover:text-[#6B8A1A] transition-colors">
                              <Link2 className="w-3 h-3" />
                              Connect
                            </button>
                          )}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <button className="p-1.5 text-gray-400 hover:text-[#1A1A1A] hover:bg-gray-100 rounded-lg transition-colors" data-testid={`action-${attr.name}`}>
                            <Settings className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredAttrs.length === 0 && (
                      <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-400">No attributes found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'Profiling' && (
            <div data-testid="profiling-tab-content">
              {/* Toggle */}
              <div className="inline-flex bg-gray-100 rounded-lg p-1 mb-6" data-testid="profiling-toggle">
                <button
                  onClick={() => setProfileToggle('table')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    profileToggle === 'table' ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm' : 'text-gray-500'
                  }`}
                >
                  Table Profile
                </button>
                <button
                  onClick={() => setProfileToggle('column')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    profileToggle === 'column' ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm' : 'text-gray-500'
                  }`}
                >
                  Column Profile
                </button>
              </div>

              {profileToggle === 'table' && (
                <div data-testid="table-profile-content" className="space-y-6">
                  {/* Table Profile Summary Cards */}
                  <div className="grid grid-cols-6 gap-4 mb-6" data-testid="table-profile-summary-cards">
                    {[
                      { label: 'Row Count', value: prof.rowCount },
                      { label: 'Column Count', value: prof.columnCount },
                      { label: 'Data Size', value: prof.size },
                      { label: 'Scans (30d)', value: prof.scansCount30d },
                      { label: 'Read/Write Ratio', value: prof.readWriteRatio },
                      { label: 'Avg Latency', value: prof.avgQueryLatencyMs },
                    ].map(card => (
                      <div
                        key={card.label}
                        className="bg-white border border-gray-200 rounded-xl p-4 hover:border-[#A7D129] transition-colors duration-200"
                      >
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{card.label}</p>
                        <p className="text-xl font-bold text-[#1A1A1A]">{card.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Main Grid: Health & Types */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Health & Key Integrity Card */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:border-[#A7D129] transition-colors duration-200">
                      <div className="flex items-center gap-2 mb-5">
                        <CheckCircle2 className="w-5 h-5 text-[#A7D129]" />
                        <h3 className="text-sm font-semibold text-[#1A1A1A]">Data Health & Integrity</h3>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex justify-between border-b border-gray-100 pb-3">
                          <span className="text-xs text-gray-500 font-medium">Duplicate Rows</span>
                          <span className={`text-xs font-mono font-medium ${prof.duplicateRows !== '0' ? 'text-amber-600' : 'text-gray-800'}`}>
                            {prof.duplicateRows} ({prof.duplicateRowsPct}%)
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 pb-3">
                          <span className="text-xs text-gray-500 font-medium">Null Cells (Overall)</span>
                          <span className="text-xs text-gray-800 font-mono font-medium">{prof.nullCells} ({prof.nullCellsPct}%)</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 pb-3">
                          <span className="text-xs text-gray-500 font-medium">Primary Key Status</span>
                          <span className="text-xs text-gray-800 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#A7D129]" />
                            {prof.primaryKeyStatus}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 pb-3">
                          <span className="text-xs text-gray-500 font-medium">Foreign Key Integrity</span>
                          <span className="text-xs text-gray-800 font-medium flex items-center gap-1">
                            {prof.foreignKeyStatus.includes('100%') ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#A7D129]" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                            {prof.foreignKeyStatus}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 pb-3">
                          <span className="text-xs text-gray-500 font-medium">Created Date</span>
                          <span className="text-xs text-gray-800 font-medium flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gray-400" />
                            {prof.createdDate}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-gray-500 font-medium">Last Profile Update</span>
                          <span className="text-xs text-gray-800 font-medium flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            {prof.lastUpdated}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Data Types Distribution & Users */}
                    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:border-[#A7D129] transition-colors duration-200 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-5">
                          <Hash className="w-5 h-5 text-[#A7D129]" />
                          <h3 className="text-sm font-semibold text-[#1A1A1A]">Data Types Distribution</h3>
                        </div>

                        <div className="space-y-4">
                          {prof.dataTypesDistribution.map(dt => (
                            <div key={dt.type} className="flex flex-col gap-1.5">
                              <div className="flex justify-between text-xs font-semibold text-[#1A1A1A]">
                                <span className="font-mono text-[11px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{dt.type}</span>
                                <span className="text-gray-500 font-normal">{dt.count} {dt.count > 1 ? 'columns' : 'column'} ({dt.pct}%)</span>
                              </div>
                              <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-[#A7D129] rounded-full transition-all" style={{ width: `${dt.pct}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-gray-100 pt-4 mt-6">
                        <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2.5">Top Querying Users / Service Accounts</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {prof.topUsers.map(user => (
                            <span
                              key={user}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-gray-50 border border-gray-200 rounded-full text-[11px] font-medium text-gray-600 font-mono hover:border-[#A7D129] transition-colors"
                              data-testid={`top-user-${user}`}
                            >
                              <User className="w-3 h-3 text-gray-400" />
                              {user}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Operations Log Table */}
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mt-6" data-testid="table-profile-recent-queries">
                    <div className="border-b border-gray-200 bg-gray-50/50 px-5 py-4 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#1A1A1A]">Recent SQL Queries & Execution Log</h3>
                        <p className="text-xs text-gray-500">Last queries captured from database audit logs</p>
                      </div>
                      <Activity className="w-4 h-4 text-gray-400" />
                    </div>
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50/80">
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">SQL / Operation</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">User / Service</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Timestamp</th>
                          <th className="text-right text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Latency</th>
                        </tr>
                      </thead>
                      <tbody>
                        {prof.recentQueries.map((q, idx) => (
                          <tr key={idx} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/30 transition-colors">
                            <td className="px-5 py-3.5 text-xs font-mono text-gray-800 max-w-lg truncate" title={q.query}>{q.query}</td>
                            <td className="px-5 py-3.5 text-xs text-gray-600 font-mono">{q.user}</td>
                            <td className="px-5 py-3.5 text-xs text-gray-500">{q.time}</td>
                            <td className="px-5 py-3.5 text-xs text-gray-700 text-right font-medium font-mono">{q.latency}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {profileToggle === 'column' && (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-6 gap-4 mb-8" data-testid="profiling-summary-cards">
                    {[
                      { label: 'Row Count', value: '576' },
                      { label: 'Column Count', value: '10' },
                      { label: 'Profile Sample', value: '50' },
                      { label: 'Size', value: '150 kb' },
                      { label: 'Created Date', value: '12 Apr 2024' },
                      { label: 'Last Updated', value: '10 Oct 2024' },
                    ].map(card => (
                      <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-4">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">{card.label}</p>
                        <p className="text-xl font-bold text-[#1A1A1A]">{card.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Profiling Table */}
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full" data-testid="profiling-table">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50/80">
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Name</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Data Type</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">NULL %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">UNIQUE %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">DISTINCT %</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Value Count</th>
                          <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Tests</th>
                          <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profilingData.map(row => (
                          <tr key={row.name} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-3.5 text-sm font-medium text-[#1A1A1A] font-mono">{row.name}</td>
                            <td className="px-5 py-3.5">
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-mono">{row.dataType}</span>
                            </td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.nullPct} /></td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.uniquePct} /></td>
                            <td className="px-5 py-3.5"><ProgressBar value={row.distinctPct} /></td>
                            <td className="px-5 py-3.5 text-sm text-gray-600">{row.valueCount}</td>
                            <td className="px-5 py-3.5 text-center text-sm text-gray-600">{row.tests}</td>
                            <td className="px-5 py-3.5 text-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                row.status === 'Passed'
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'Lineage' && (
            <LineageView tableId={id} />
          )}

          {activeTab === 'Data Sample' && (
            <DataSampleView tableName={detail.name} />
          )}

          {activeTab === 'Data Quality' && (() => {
            const dqData = tableDataQualityData[id] || defaultDataQualityData;
            return (
              <div data-testid="data-quality-tab-content" className="space-y-8">
                {/* Top Section: DQ Summary */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-[#1A1A1A]">Data Quality Summary</h3>
                    <span className="text-xs text-gray-400 italic">Common metrics for data management</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="dq-summary-cards">
                    {dqData.metrics.map(metric => (
                      <div key={metric.name} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-[#A7D129] transition-all duration-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-sm font-semibold text-[#1A1A1A]">{metric.name}</h4>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${
                            metric.status === 'Passed'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {metric.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mb-4 h-8 overflow-hidden">{metric.description}</p>
                        <div className="flex items-center justify-between mt-auto">
                          <ProgressBar value={metric.score} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Section: DQ Jobs */}
                <div className="pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-[#1A1A1A]">Data Quality Jobs</h3>
                      <p className="text-xs text-gray-400 mt-0.5">List of active, completed, and scheduled validation pipelines</p>
                    </div>
                    <button
                      disabled
                      data-testid="add-dq-job-button"
                      className="bg-[#A7D129] text-[#1A1A1A] opacity-50 cursor-not-allowed font-medium px-4 py-2.5 rounded-lg text-sm flex items-center gap-2 border border-transparent shadow-sm"
                    >
                      Add New Job
                    </button>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                    <table className="w-full" data-testid="dq-jobs-table">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50/80">
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Job ID</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Job Name</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Rule Type</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Target Field</th>
                          <th className="text-center text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Status</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Result Details</th>
                          <th className="text-left text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Last Execution</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dqData.jobs.map(job => (
                          <tr key={job.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50/50 transition-colors">
                            <td className="px-5 py-4 text-xs font-semibold text-gray-500 font-mono">{job.id}</td>
                            <td className="px-5 py-4 text-sm font-medium text-[#1A1A1A]">{job.name}</td>
                            <td className="px-5 py-4 text-sm text-gray-500">{job.rule}</td>
                            <td className="px-5 py-4 text-xs text-gray-500 font-mono">{job.target}</td>
                            <td className="px-5 py-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                job.status === 'Completed'
                                  ? 'bg-green-50 text-green-700 border-green-200'
                                  : job.status === 'Running'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200 animate-pulse'
                                  : 'bg-gray-50 text-gray-600 border-gray-200'
                              }`}>
                                {job.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-sm text-gray-500">{job.result}</td>
                            <td className="px-5 py-4 text-xs text-gray-400">{job.runTime}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {activeTab === 'General Information' && (() => {
            const db = dbLogos[detail.dbType] || { label: detail.dbType, color: 'bg-gray-100 text-gray-700 border-gray-200', logo: '' };
            return (
              <div data-testid="general-info-tab-content">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <table className="w-full" data-testid="general-info-table">
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Table Name</td>
                        <td className="px-6 py-5 text-sm font-medium text-[#1A1A1A] font-mono">{detail.name}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Schema</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A] font-mono">{detail.schema}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Database</td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            {db.logo && <img src={db.logo} alt={db.label} className="w-8 h-8" />}
                            <div>
                              <p className="text-sm font-medium text-[#1A1A1A]">{detail.database}</p>
                              <span className={`inline-flex items-center mt-1 px-2 py-0.5 rounded text-[11px] font-medium border ${db.color}`}>{db.label}</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Database IP</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A] font-mono">{detail.dbIp}</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Last Scanned</td>
                        <td className="px-6 py-5 text-sm text-[#1A1A1A]">{detail.lastScanned}</td>
                      </tr>
                      <tr>
                        <td className="px-6 py-5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider w-48 align-top">Last Scanned By</td>
                        <td className="px-6 py-5">
                          <span className="inline-flex items-center px-2.5 py-1 bg-gray-100 border border-gray-200 rounded-lg text-xs font-medium text-gray-700">{detail.lastScannedBy}</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
};

export default TableDetail;
