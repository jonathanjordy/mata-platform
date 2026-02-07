import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import MetadataRepository from './pages/MetadataRepository';
import DataMarketplace from './pages/DataMarketplace';
import AdminPanel from './pages/AdminPanel';
import DatasetDetail from './pages/DatasetDetail';
import DataElementDetail from './pages/DataElementDetail';
import MetadataSubmission from './pages/MetadataSubmission';
import ApprovalManagement from './pages/ApprovalManagement';
import DataCatalog from './pages/DataCatalog';
import TableDetail from './pages/TableDetail';
import CatalogManagement from './pages/CatalogManagement';

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/repository" element={<MetadataRepository />} />
          <Route path="/repository/dataset/:id" element={<DatasetDetail />} />
          <Route path="/repository/element/:id" element={<DataElementDetail />} />
          <Route path="/metadata-submission" element={<MetadataSubmission />} />
          <Route path="/approval-management" element={<ApprovalManagement />} />
          <Route path="/marketplace" element={<DataMarketplace />} />
          <Route path="/catalog" element={<DataCatalog />} />
          <Route path="/catalog/table/:id" element={<TableDetail />} />
          <Route path="/catalog-management" element={<CatalogManagement />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;