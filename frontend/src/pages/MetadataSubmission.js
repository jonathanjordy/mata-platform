import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { ChevronLeft, ChevronRight, Plus, X, Search, Trash2 } from 'lucide-react';
import { dataElements as existingElements } from '../data/mockData';

const MetadataSubmission = () => {
  const navigate = useNavigate();
  const [currentStage, setCurrentStage] = useState(1);
  
  // Stage 1: Dataset Information
  const [datasetTitle, setDatasetTitle] = useState('');
  const [datasetDefinition, setDatasetDefinition] = useState('');
  const [datasetAliases, setDatasetAliases] = useState([]);
  const [aliasInput, setAliasInput] = useState('');
  const [datasetType, setDatasetType] = useState('');

  // Stage 2: Data Element Information
  const [addedDataElements, setAddedDataElements] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('existing'); // 'existing' or 'new'
  const [selectedElements, setSelectedElements] = useState([]);
  const [elementSearchQuery, setElementSearchQuery] = useState('');

  // New data element form
  const [newElement, setNewElement] = useState({
    name: '',
    definition: '',
    example: '',
    aliases: [],
    dataType: '',
    isPII: false,
    length: '',
    dataDomain: '',
    businessLogic: '',
    formulation: '',
    dataRetention: '',
    confidentialityLevel: '',
    backupCriteria: '',
    restoreCriteria: '',
    logsCriteria: '',
    slaRules: '',
    dataSteward: '',
    dataCustodian: '',
    dataOwner: '',
    dataProducer: ''
  });
  const [newElementAliasInput, setNewElementAliasInput] = useState('');

  // Stage 3: Approval Information
  const [checker, setChecker] = useState('');
  const [metadataSpecialist, setMetadataSpecialist] = useState('');
  const dataOwners = ['Divisi Customer Data', 'Divisi Finance']; // Read-only

  const stages = [
    { number: 1, label: 'Dataset Information' },
    { number: 2, label: 'Data Element Information' },
    { number: 3, label: 'Approval Information' }
  ];

  const handleAddAlias = (e) => {
    if (e.key === 'Enter' && aliasInput.trim()) {
      e.preventDefault();
      setDatasetAliases([...datasetAliases, aliasInput.trim()]);
      setAliasInput('');
    }
  };

  const handleRemoveAlias = (index) => {
    setDatasetAliases(datasetAliases.filter((_, i) => i !== index));
  };

  const handleAddNewElementAlias = (e) => {
    if (e.key === 'Enter' && newElementAliasInput.trim()) {
      e.preventDefault();
      setNewElement({
        ...newElement,
        aliases: [...newElement.aliases, newElementAliasInput.trim()]
      });
      setNewElementAliasInput('');
    }
  };

  const handleRemoveNewElementAlias = (index) => {
    setNewElement({
      ...newElement,
      aliases: newElement.aliases.filter((_, i) => i !== index)
    });
  };

  const handleToggleSelection = (elementId) => {
    setSelectedElements(prev =>
      prev.includes(elementId)
        ? prev.filter(id => id !== elementId)
        : [...prev, elementId]
    );
  };

  const handleAddSelected = () => {
    const elementsToAdd = existingElements.filter(el => selectedElements.includes(el.id));
    setAddedDataElements([...addedDataElements, ...elementsToAdd]);
    setSelectedElements([]);
    setShowModal(false);
  };

  const handleCreateAndAdd = () => {
    const newElementWithId = {
      ...newElement,
      id: `custom-${Date.now()}`,
      isCustom: true
    };
    setAddedDataElements([...addedDataElements, newElementWithId]);
    setNewElement({
      name: '',
      definition: '',
      example: '',
      aliases: [],
      dataType: '',
      isPII: false,
      length: '',
      dataDomain: '',
      businessLogic: '',
      formulation: '',
      dataRetention: '',
      confidentialityLevel: '',
      backupCriteria: '',
      restoreCriteria: '',
      logsCriteria: '',
      slaRules: '',
      dataSteward: '',
      dataCustodian: '',
      dataOwner: '',
      dataProducer: ''
    });
    setShowModal(false);
  };

  const handleRemoveElement = (elementId) => {
    setAddedDataElements(addedDataElements.filter(el => el.id !== elementId));
  };

  const handleNext = () => {
    if (currentStage < 3) {
      setCurrentStage(currentStage + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStage > 1) {
      setCurrentStage(currentStage - 1);
    }
  };

  const handleSubmit = () => {
    alert('Metadata submitted successfully!');
    navigate('/repository');
  };

  const filteredExistingElements = existingElements.filter(el =>
    el.name.toLowerCase().includes(elementSearchQuery.toLowerCase()) ||
    el.definition.toLowerCase().includes(elementSearchQuery.toLowerCase())
  );

  const getConfidentialityBadge = (level) => {
    const number = level?.slice(-1);
    return `badge badge-c${number}`;
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#FAFAFA]" data-testid="metadata-submission-page">
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-[#1A1A1A]">Metadata Submission Form</h1>
              
              {/* Navigation Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePrevious}
                  disabled={currentStage === 1}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  data-testid="previous-button"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentStage === 3}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  data-testid="next-button"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Stylish Progress Stepper */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                {stages.map((stage, index) => (
                  <React.Fragment key={stage.number}>
                    <div className="flex flex-col items-center flex-1">
                      <div className="flex items-center w-full">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex items-center justify-center w-12 h-12 rounded-full border-2 font-semibold text-sm transition-all ${
                              currentStage >= stage.number
                                ? 'bg-[#A7D129] border-[#A7D129] text-white shadow-md'
                                : 'bg-white border-gray-300 text-gray-400'
                            }`}
                          >
                            {stage.number}
                          </div>
                          <span
                            className={`mt-3 text-sm text-center transition-all ${
                              currentStage >= stage.number
                                ? 'font-semibold text-[#1A1A1A]'
                                : 'text-gray-400'
                            }`}
                          >
                            {stage.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    {index < stages.length - 1 && (
                      <div className="flex-1 flex items-center px-4" style={{ marginBottom: '32px' }}>
                        <div className={`h-1 w-full rounded-full transition-all ${
                          currentStage > stage.number ? 'bg-[#A7D129]' : 'bg-gray-200'
                        }`} />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Stage Content */}
          <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
            {/* Stage 1: Dataset Information */}
            {currentStage === 1 && (
              <div className="space-y-6" data-testid="stage-1">
                <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-6">Dataset Information</h2>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dataset Title *
                  </label>
                  <input
                    type="text"
                    value={datasetTitle}
                    onChange={(e) => setDatasetTitle(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    placeholder="Enter dataset title"
                    data-testid="dataset-title-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dataset Definition *
                  </label>
                  <textarea
                    value={datasetDefinition}
                    onChange={(e) => setDatasetDefinition(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    placeholder="Describe the dataset"
                    data-testid="dataset-definition-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dataset Aliases
                  </label>
                  <input
                    type="text"
                    value={aliasInput}
                    onChange={(e) => setAliasInput(e.target.value)}
                    onKeyDown={handleAddAlias}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    placeholder="Type and press Enter to add aliases"
                    data-testid="dataset-alias-input"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {datasetAliases.map((alias, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                        data-testid={`alias-pill-${index}`}
                      >
                        {alias}
                        <button
                          onClick={() => handleRemoveAlias(index)}
                          className="hover:text-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dataset Type *
                  </label>
                  <select
                    value={datasetType}
                    onChange={(e) => setDatasetType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    data-testid="dataset-type-select"
                  >
                    <option value="">Select type</option>
                    <option value="Dashboard">Dashboard</option>
                    <option value="Table">Table</option>
                    <option value="View">View</option>
                    <option value="Report">Report</option>
                  </select>
                </div>
              </div>
            )}

            {/* Stage 2: Data Element Information */}
            {currentStage === 2 && (
              <div className="space-y-6" data-testid="stage-2">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-[#1A1A1A]">Data Element Information</h2>
                  <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors"
                    data-testid="add-data-element-button"
                  >
                    <Plus className="w-4 h-4" />
                    Add Data Element
                  </button>
                </div>

                {/* Data Elements Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Definition</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Data Type</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Data Owner</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Confidentiality</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {addedDataElements.length > 0 ? (
                        addedDataElements.map((element) => (
                          <tr key={element.id} data-testid={`added-element-${element.id}`}>
                            <td className="px-6 py-4 text-sm font-medium text-[#1A1A1A]">{element.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{element.definition}</td>
                            <td className="px-6 py-4 text-sm">{element.dataType}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{element.dataOwner || element.dataOwnerDivision || 'N/A'}</td>
                            <td className="px-6 py-4">
                              <span className={getConfidentialityBadge(element.confidentialityLevel)}>
                                {element.confidentialityLevel}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <button
                                onClick={() => handleRemoveElement(element.id)}
                                className="text-red-600 hover:text-red-800 transition-colors"
                                data-testid={`remove-element-${element.id}`}
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                            No data elements added yet. Click "Add Data Element" to get started.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Stage 3: Approval Information */}
            {currentStage === 3 && (
              <div className="space-y-6" data-testid="stage-3">
                <h2 className="text-2xl font-semibold text-[#1A1A1A] mb-6">Approval Information</h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Checker *
                  </label>
                  <select
                    value={checker}
                    onChange={(e) => setChecker(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    data-testid="checker-select"
                  >
                    <option value="">Select checker</option>
                    <option value="Budi Santoso">Budi Santoso</option>
                    <option value="Ani Wijaya">Ani Wijaya</option>
                    <option value="Dewi Lestari">Dewi Lestari</option>
                    <option value="Eko Prasetyo">Eko Prasetyo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data Owners (Read-Only)
                  </label>
                  <div className="flex flex-wrap gap-2 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    {dataOwners.map((owner, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium"
                        data-testid={`data-owner-${index}`}
                      >
                        {owner}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Metadata Specialist *
                  </label>
                  <select
                    value={metadataSpecialist}
                    onChange={(e) => setMetadataSpecialist(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                    data-testid="metadata-specialist-select"
                  >
                    <option value="">Select specialist</option>
                    <option value="Ahmad Fauzi">Ahmad Fauzi</option>
                    <option value="Siti Rahayu">Siti Rahayu</option>
                    <option value="Rudi Hartono">Rudi Hartono</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Action Button */}
          <div className="flex justify-end">
            <button
              onClick={currentStage === 3 ? handleSubmit : handleNext}
              className="px-6 py-2 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors"
              data-testid="save-continue-button"
            >
              {currentStage === 3 ? 'Submit' : 'Save & Continue'}
            </button>
          </div>
        </div>
      </div>

      {/* Modal for Adding Data Elements */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div
            className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            data-testid="add-element-modal"
          >
            {/* Modal Header with Toggle */}
            <div className="border-b border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-2xl font-bold text-[#1A1A1A]">Add Data Element</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                  data-testid="close-modal-button"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Toggle */}
              <div className="inline-flex p-1 bg-gray-100 rounded-lg">
                <button
                  onClick={() => setModalMode('existing')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                    modalMode === 'existing'
                      ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  data-testid="pick-existing-tab"
                >
                  Pick Existing
                </button>
                <button
                  onClick={() => setModalMode('new')}
                  className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                    modalMode === 'new'
                      ? 'bg-[#A7D129] text-[#1A1A1A] shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  data-testid="create-new-tab"
                >
                  Create New
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {modalMode === 'existing' ? (
                <div data-testid="pick-existing-content">
                  {/* Search Bar */}
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={elementSearchQuery}
                      onChange={(e) => setElementSearchQuery(e.target.value)}
                      placeholder="Search data elements..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                      data-testid="modal-search-input"
                    />
                  </div>

                  {/* Elements List */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left w-12">
                            <input type="checkbox" className="rounded" />
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Name</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Definition</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Owner</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredExistingElements.map((element) => (
                          <tr key={element.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <input
                                type="checkbox"
                                checked={selectedElements.includes(element.id)}
                                onChange={() => handleToggleSelection(element.id)}
                                className="rounded"
                                data-testid={`checkbox-${element.id}`}
                              />
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-[#1A1A1A]">{element.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{element.definition}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{element.dataOwner}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleAddSelected}
                      disabled={selectedElements.length === 0}
                      className="px-6 py-2 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      data-testid="add-selected-button"
                    >
                      Add Selected ({selectedElements.length})
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-8" data-testid="create-new-content">
                  {/* Section: Data Element Info */}
                  <div>
                    <h4 className="text-lg font-semibold text-[#1A1A1A] mb-4 pb-2 border-b border-gray-200">
                      Data Element Info
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                        <input
                          type="text"
                          value={newElement.name}
                          onChange={(e) => setNewElement({ ...newElement, name: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                          data-testid="new-element-name"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Definition *</label>
                        <textarea
                          value={newElement.definition}
                          onChange={(e) => setNewElement({ ...newElement, definition: e.target.value })}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                          data-testid="new-element-definition"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Example</label>
                        <input
                          type="text"
                          value={newElement.example}
                          onChange={(e) => setNewElement({ ...newElement, example: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Type *</label>
                        <select
                          value={newElement.dataType}
                          onChange={(e) => setNewElement({ ...newElement, dataType: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        >
                          <option value="">Select type</option>
                          <option value="String">String</option>
                          <option value="Integer">Integer</option>
                          <option value="Decimal">Decimal</option>
                          <option value="DateTime">DateTime</option>
                          <option value="Boolean">Boolean</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Aliases</label>
                        <input
                          type="text"
                          value={newElementAliasInput}
                          onChange={(e) => setNewElementAliasInput(e.target.value)}
                          onKeyDown={handleAddNewElementAlias}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                          placeholder="Type and press Enter"
                        />
                        <div className="flex flex-wrap gap-2 mt-2">
                          {newElement.aliases.map((alias, index) => (
                            <span key={index} className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                              {alias}
                              <button onClick={() => handleRemoveNewElementAlias(index)}>
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Is PII *</label>
                        <div className="flex gap-4 mt-2">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              checked={newElement.isPII === true}
                              onChange={() => setNewElement({ ...newElement, isPII: true })}
                              className="mr-2"
                            />
                            Yes
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              checked={newElement.isPII === false}
                              onChange={() => setNewElement({ ...newElement, isPII: false })}
                              className="mr-2"
                            />
                            No
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Length</label>
                        <input
                          type="text"
                          value={newElement.length}
                          onChange={(e) => setNewElement({ ...newElement, length: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Domain *</label>
                        <select
                          value={newElement.dataDomain}
                          onChange={(e) => setNewElement({ ...newElement, dataDomain: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        >
                          <option value="">Select domain</option>
                          <option value="Customer">Customer</option>
                          <option value="Operations">Operations</option>
                          <option value="Risk">Risk</option>
                          <option value="Credit">Credit</option>
                          <option value="Product">Product</option>
                          <option value="Compliance">Compliance</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Confidentiality Level *</label>
                        <select
                          value={newElement.confidentialityLevel}
                          onChange={(e) => setNewElement({ ...newElement, confidentialityLevel: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        >
                          <option value="">Select level</option>
                          <option value="C1">C1</option>
                          <option value="C2">C2</option>
                          <option value="C3">C3</option>
                          <option value="C4">C4</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Business Logic</label>
                        <textarea
                          value={newElement.businessLogic}
                          onChange={(e) => setNewElement({ ...newElement, businessLogic: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Formulation</label>
                        <textarea
                          value={newElement.formulation}
                          onChange={(e) => setNewElement({ ...newElement, formulation: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Retention</label>
                        <input
                          type="text"
                          value={newElement.dataRetention}
                          onChange={(e) => setNewElement({ ...newElement, dataRetention: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section: Operational Metadata */}
                  <div>
                    <h4 className="text-lg font-semibold text-[#1A1A1A] mb-4 pb-2 border-b border-gray-200">
                      Operational Metadata
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Backup Criteria</label>
                        <textarea
                          value={newElement.backupCriteria}
                          onChange={(e) => setNewElement({ ...newElement, backupCriteria: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Restore Criteria</label>
                        <textarea
                          value={newElement.restoreCriteria}
                          onChange={(e) => setNewElement({ ...newElement, restoreCriteria: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Logs Criteria</label>
                        <textarea
                          value={newElement.logsCriteria}
                          onChange={(e) => setNewElement({ ...newElement, logsCriteria: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">SLA Rules</label>
                        <textarea
                          value={newElement.slaRules}
                          onChange={(e) => setNewElement({ ...newElement, slaRules: e.target.value })}
                          rows={2}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section: Governance */}
                  <div>
                    <h4 className="text-lg font-semibold text-[#1A1A1A] mb-4 pb-2 border-b border-gray-200">
                      Governance
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Steward</label>
                        <input
                          type="text"
                          value={newElement.dataSteward}
                          onChange={(e) => setNewElement({ ...newElement, dataSteward: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Custodian</label>
                        <input
                          type="text"
                          value={newElement.dataCustodian}
                          onChange={(e) => setNewElement({ ...newElement, dataCustodian: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Owner</label>
                        <input
                          type="text"
                          value={newElement.dataOwner}
                          onChange={(e) => setNewElement({ ...newElement, dataOwner: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Data Producer</label>
                        <input
                          type="text"
                          value={newElement.dataProducer}
                          onChange={(e) => setNewElement({ ...newElement, dataProducer: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A7D129]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={handleCreateAndAdd}
                      className="px-6 py-2 bg-[#A7D129] text-[#1A1A1A] font-medium rounded-lg hover:bg-[#96BD24] transition-colors"
                      data-testid="create-and-add-button"
                    >
                      Create & Add
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default MetadataSubmission;
