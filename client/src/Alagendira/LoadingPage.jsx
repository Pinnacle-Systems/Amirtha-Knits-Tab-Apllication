import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useMediaQuery } from "react-responsive";
import {
  useGetLoadingDetailQuery,
  useUpdateLoadingDetailMutation,
  useGetContractorDetailQuery,
  useGetMachineDetailQuery,
  useGetLotPrepareDetailQuery,
} from "../redux/services/LotDetailData";
import {
  FiFilter,
  FiRefreshCw,
  FiX,
  FiEdit2,
  FiCheckCircle,
  FiEye,
  FiSearch,
} from "react-icons/fi";
import { MdTableChart, MdGridView } from "react-icons/md";
import { BsCheckCircleFill } from "react-icons/bs";
import Swal from "sweetalert2";
import "./LotPreparation.css";
import DateTimeInputExample, { getRailwayTime24 } from "./utils";
import { useLanguage } from "../Context/LanguageContext";

const translations = {
  en: {
    searchPlaceholder: "Search lots...",
    tableView: "Table View",
    cardView: "Card View",
    filter: "Filter",
    refresh: "Refresh Data",
    lot: "lot",
    lots: "lots",
    items: "items",
    batchNo: "Batch No",
    customer: "Customer",
    process: "Process",
    processName: "Process Name",
    fabric: "Fabric",
    styleItem: "Style Item",
    color: "Color",
    route: "Route",
    grnNo: "GRN No",
    qty: "Qty",
    quantity: "Quantity",
    partyDc: "Party Dc",
    fromProcess: "From Process",
    toProcess: "To Process",
    prepareBy: "prepare By",
    lotPreparedBy: "lot preparedby",
    status: "Status",
    actions: "Actions",
    viewDetails: "View details",
    complete: "Complete",
    edit: "Edit",
    markAllCompleted: "Mark all as completed",
    completed: "Completed",
    inProgress: "In Progress",
    groupInfo: "Group Information",
    totalQuantity: "Total Quantity",
    of: "of",
    fabrics: "Fabrics",
    styleItems: "Style Items",
    grnNumbers: "GRN Numbers",
    allItemsInBatch: "All Items in This Batch",
    machine: "Machine",
    contractor: "Contractor",
    remarks: "Remarks",
    select: "Select",
    no: "No",
    filterLots: "Filter Lots",
    filterBy: "Filter by",
    resetFilters: "Reset Filters",
    applyFilters: "Apply Filters",
    loadingData: "Loading loading data...",
    errorLoading: "Error loading data",
    unknownError: "Unknown error occurred",
    dataFormatError: "Data Format Error",
    unexpectedStatusCode: "Received unexpected status code:",
    retry: "Retry",
    noDataAvailable: "No Loading data available",
    noLotsMatch: "No lots match your search or filters",
    startByCreating: "Start by creating a new Loading entry",
    tryAdjusting: "Try adjusting your search or filters",
    clearFilters: "Clear Filters",
    updatingLotStatus: "Updating lot status...",
    pleaseSelectMachineAndContractor:
      "Please select Machine, Contractor, and Date & Time",
    lotMarkedCompleted: "Lot marked as completed!",
    failedToUpdateLot: "Failed to update lot. ",
  },
  ta: {
    searchPlaceholder: "லாட்களைத் தேடுங்கள்...",
    tableView: "அட்டவணைப் பார்வை",
    cardView: "கார்டு பார்வை",
    filter: "வடிகட்டு",
    refresh: "தரவை புதுப்பி",
    lot: "லாட்",
    lots: "லாட்கள்",
    items: "உருப்படிகள்",
    batchNo: "தொகுதி எண்",
    customer: "வாடிக்கையாளர்",
    process: "செயல்முறை",
    processName: "செயல்முறை பெயர்",
    fabric: "துணி",
    styleItem: "ஸ்டைல் ஐட்டம்",
    color: "நிறம்",
    route: "பாதை",
    grnNo: "GRN எண்",
    qty: "அளவு",
    quantity: "அளவு",
    partyDc: "பார்ட்டி DC",
    fromProcess: "முந்தைய செயல்முறை",
    toProcess: "அடுத்த செயல்முறை",
    prepareBy: "தயாரித்தவர்",
    lotPreparedBy: "லாட் தயாரித்தவர்",
    status: "நிலை",
    actions: "செயல்கள்",
    viewDetails: "விவரங்களைக் காண்க",
    complete: "முடிக்கவும்",
    edit: "திருத்து",
    markAllCompleted: "அனைத்தையும் முடிந்ததாகக் குறிக்கவும்",
    completed: "முடிந்தது",
    inProgress: "செயலில் உள்ளது",
    groupInfo: "குழு விவரம்",
    totalQuantity: "மொத்த அளவு",
    of: "இல்",
    fabrics: "துணிகள்",
    styleItems: "ஸ்டைல் ஐட்டங்கள்",
    grnNumbers: "GRN எண்கள்",
    allItemsInBatch: "இந்த தொகுதியில் உள்ள அனைத்து உருப்படிகளும்",
    machine: "இயந்திரம்",
    contractor: "ஒப்பந்தக்காரர்",
    remarks: "குறிப்புகள்",
    select: "தேர்ந்தெடு",
    no: "இல்லை",
    filterLots: "லாட்களை வடிகட்டவும்",
    filterBy: "வடிகட்டு:",
    resetFilters: "வடிகட்டிகளை மீட்டமை",
    applyFilters: "வடிகட்டிகளைப் பயன்படுத்து",
    loadingData: "ஏற்றுதல் தரவு ஏற்றப்படுகிறது...",
    errorLoading: "தரவை ஏற்றுவதில் பிழை",
    unknownError: "அறியப்படாத பிழை ஏற்பட்டது",
    dataFormatError: "தரவு வடிவமைப்பு பிழை",
    unexpectedStatusCode: "எதிர்பாராத நிலை குறியீடு:",
    retry: "மீண்டும் முயற்சி செய்",
    noDataAvailable: "ஏற்றுதல் தரவு எதுவும் கிடைக்கவில்லை",
    noLotsMatch: "உங்கள் தேடல் அல்லது வடிகட்டிகளுக்கு பொருந்தும் லாட்கள் இல்லை",
    startByCreating: "புதிய ஏற்றுதல் பதிவை உருவாக்குவதன் மூலம் தொடங்கவும்",
    tryAdjusting: "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்ற முயற்சிக்கவும்",
    clearFilters: "வடிகட்டிகளை அழிக்கவும்",
    updatingLotStatus: "லாட் நிலை புதுப்பிக்கப்படுகிறது...",
    pleaseSelectMachineAndContractor:
      "இயந்திரம், ஒப்பந்தக்காரர் மற்றும் தேதி & நேரத்தைத் தேர்ந்தெடுக்கவும்",
    lotMarkedCompleted: "லாட் முடிந்ததாகக் குறிக்கப்பட்டது!",
    failedToUpdateLot: "லாட்டைப் புதுப்பிக்க முடியவில்லை. ",
  },
  hi: {
    searchPlaceholder: "लॉट खोजें...",
    tableView: "तालिका दृश्य",
    cardView: "कार्ड दृश्य",
    filter: "फ़िल्टर",
    refresh: "डेटा रीफ़्रेश करें",
    lot: "लॉट",
    lots: "लॉट",
    items: "आइटम",
    batchNo: "बैच नं.",
    customer: "ग्राहक",
    process: "प्रक्रिया",
    processName: "प्रक्रिया का नाम",
    fabric: "कपड़ा",
    styleItem: "स्टाइल आइटम",
    color: "रंग",
    route: "मार्ग",
    grnNo: "GRN नं.",
    qty: "मात्रा",
    quantity: "मात्रा",
    partyDc: "पार्टी DC",
    fromProcess: "पिछली प्रक्रिया",
    toProcess: "अगली प्रक्रिया",
    prepareBy: "तैयारकर्ता",
    lotPreparedBy: "लॉट तैयारकर्ता",
    status: "स्थिति",
    actions: "कार्रवाई",
    viewDetails: "विवरण देखें",
    complete: "पूर्ण करें",
    edit: "संपादित करें",
    markAllCompleted: "सभी को पूर्ण चिह्नित करें",
    completed: "पूर्ण",
    inProgress: "प्रगति पर है",
    groupInfo: "समूह जानकारी",
    totalQuantity: "कुल मात्रा",
    of: "में से",
    fabrics: "कपड़े",
    styleItems: "स्टाइल आइटम",
    grnNumbers: "GRN नंबर",
    allItemsInBatch: "इस बैच के सभी आइटम",
    machine: "मशीन",
    contractor: "ठेकेदार",
    remarks: "टिप्पणियाँ",
    select: "चुनें",
    no: "कोई नहीं",
    filterLots: "लॉट फ़िल्टर करें",
    filterBy: "फ़िल्टर करें:",
    resetFilters: "फ़िल्टर रीसेट करें",
    applyFilters: "फ़िल्टर लागू करें",
    loadingData: "लोडिंग डेटा लोड हो रहा है...",
    errorLoading: "डेटा लोड करने में त्रुटि",
    unknownError: "अज्ञात त्रुटि हुई",
    dataFormatError: "डेटा प्रारूप त्रुटि",
    unexpectedStatusCode: "अप्रत्याशित स्थिति कोड प्राप्त हुआ:",
    retry: "पुनः प्रयास करें",
    noDataAvailable: "कोई लोडिंग डेटा उपलब्ध नहीं है",
    noLotsMatch: "कोई लॉट आपकी खोज या फ़िल्टर से मेल नहीं खाता",
    startByCreating: "नई लोडिंग प्रविष्टि बनाकर शुरू करें",
    tryAdjusting: "अपनी खोज या फ़िल्टर समायोजित करने का प्रयास करें",
    clearFilters: "फ़िल्टर साफ़ करें",
    updatingLotStatus: "लॉट स्थिति अपडेट हो रही है...",
    pleaseSelectMachineAndContractor:
      "कृपया मशीन, ठेकेदार और दिनांक व समय का चयन करें",
    lotMarkedCompleted: "लॉट पूर्ण के रूप में चिह्नित!",
    failedToUpdateLot: "लॉट अपडेट करने में विफल। ",
  },
};

const FILTERS_INITIAL_STATE = {
  batchNo: "",
  customer: "",
  fabric: "",
  dateFrom: "",
  dateTo: "",
  status: "",
};

const StatusIndicator = ({ status }) => (
  <div className={`status-indicator ${status}`}>
    {status === "completed" ? (
      <BsCheckCircleFill size={12} />
    ) : (
      <div className="pending-dot" />
    )}
  </div>
);

const InfoItem = ({ label, value }) => (
  <div className="flex flex-col">
    <span className="text-sm text-gray-600">{label}</span>
    <span className="font-medium text-gray-800">{value || "-"}</span>
  </div>
);

const DropdownField = ({
  label,
  value,
  options = [],
  valueKey,
  onChange,
  t,
}) => (
  <div className="flex flex-col">
    <label className="text-sm text-gray-600 mb-1">{label}</label>
    <select
      className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#2BA94C] text-sm"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">
        {t.select} {label}
      </option>
      {options.map((item, idx) => (
        <option key={idx} value={item[valueKey]}>
          {item[valueKey]}
        </option>
      ))}
    </select>
  </div>
);

const LoadingState = ({ t }) => (
  <div className="loading-container">
    <div className="loading-spinner"></div>
    <p className="loading-text">{t.loadingData}</p>
  </div>
);

const ErrorState = ({ error, onRetry, t }) => (
  <div className="error-container">
    <div className="error-card">
      <h3 className="error-title">{t.errorLoading}</h3>
      <p className="error-message">{error?.message || t.unknownError}</p>
      <button onClick={onRetry} className="btn btn-primary">
        <FiRefreshCw className="mr-2" /> {t.retry}
      </button>
    </div>
  </div>
);

const DataFormatError = ({ statusCode, onRetry, t }) => (
  <div className="error-container">
    <div className="error-card">
      <h3 className="error-title">{t.dataFormatError}</h3>
      <p className="error-message">
        {t.unexpectedStatusCode} {statusCode}
      </p>
      <button onClick={onRetry} className="btn btn-primary">
        <FiRefreshCw className="mr-2" /> {t.retry}
      </button>
    </div>
  </div>
);
const LoadingPreparation = () => {
  const { lang } = useLanguage();
  const t = translations[lang] ?? translations.en;
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [viewMode, setViewMode] = useState(isMobile ? "cards" : "table");
  const [selectedLot, setSelectedLot] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMachine, setSelectedMachine] = useState("");
  const [selectedContractor, setSelectedContractor] = useState("");
  const [currentDateTime, setCurrentDateTime] = useState("");
  const [filters, setFilters] = useState(FILTERS_INITIAL_STATE);

  const {
    data: apiResponse,
    error,
    isLoading,
    refetch,
  } = useGetLoadingDetailQuery();
  const { data: prepareLot } = useGetLotPrepareDetailQuery();
  const prepareLotDet = prepareLot?.data;

  const ReadonlyField = ({ label, value }) => (
    <div className="flex flex-col">
      <label className="text-sm text-gray-600 mb-1">{label}</label>
      <div className="border p-2 rounded bg-gray-100 text-sm text-gray-700">
        {value || `${t.no} ${label}`}
      </div>
    </div>
  );

  const [updateLot] = useUpdateLoadingDetailMutation();
  const { data: ContractorData } = useGetContractorDetailQuery();
  const processName = selectedLot?.[0]?.PROCESSNAME;
  const { data: MachineData, refetch: refetchMachine } =
    useGetMachineDetailQuery(
      { params: { PROCESSNAME: processName } },
      { skip: !selectedLot },
    );

  const machineDet = MachineData?.data || [];
  const contractDet = ContractorData?.data || [];
  const hasDataError = !isLoading && !error && apiResponse?.statusCode !== 0;
  const hasActiveFilters = useMemo(
    () => Object.values(filters).some((val) => val !== "") || searchQuery,
    [filters, searchQuery],
  );

  useEffect(() => {
    setViewMode(isMobile ? "cards" : "table");
  }, [isMobile]);
  useEffect(() => {
    if (selectedLot?.[0]?.MACHINE) {
      setSelectedMachine(selectedLot[0].MACHINE);
    }
  }, [selectedLot]);
  useEffect(() => {
    if (selectedLot?.PROCESSNAME) {
      refetchMachine();
    }
  }, [selectedLot, refetchMachine]);

  const formatDate = useCallback((dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  const getStatus = useCallback((lot) => {
    return lot.ENDT ? "completed" : "pending";
  }, []);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const resetFilters = () => {
    setFilters(FILTERS_INITIAL_STATE);
    setSearchQuery("");
  };

  const applyFilters = () => {
    setShowFilterModal(false);
  };

  const handleLotClick = useCallback((lot) => {
    setSelectedLot(lot);
  }, []);

  const closeDetailView = useCallback(() => {
    setSelectedLot(null);
    setSelectedMachine("");
    setSelectedContractor("");
    setCurrentDateTime("");
  }, []);

  const markAsCompleted = async (lotData) => {
    if (!selectedMachine || !selectedContractor || !currentDateTime) {
      Swal.fire({
        icon: "warning",
        title: "Validation Warning",
        text: t.pleaseSelectMachineAndContractor,
      });
      return;
    }

    try {
      const payload = {
        MACHINENAME: selectedMachine,
        CONTRACTORNAME: selectedContractor,
        // STDTIME: new Date(currentDateTime).toISOString(),
        STDTIME: getRailwayTime24(currentDateTime),

        STATUS: "LOADING",
      };

      await updateLot({ ...lotData, id: lotData.IID, payload }).unwrap();

      refetch();
      closeDetailView();
      Swal.fire({
        icon: "success",
        title: "Saved!",
        text: t.lotMarkedCompleted,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: t.failedToUpdateLot + (err.data?.message || ""),
      });
      console.error("Failed to update lot:", err);
    }
  };

  const filteredData = useMemo(() => {
    if (apiResponse?.statusCode !== 0) return [];

    return (apiResponse.data || []).filter((lot) => {
      const matchesSearch =
        !searchQuery ||
        lot?.BATCHNO?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
        lot?.CUSTNAME?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
        lot?.FABRIC?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
        lot?.STYLEITEM?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
        lot?.MACHINE?.toLowerCase?.().includes(searchQuery.toLowerCase());

      const batchNoMatch =
        !filters.batchNo ||
        lot?.BATCHNO?.toLowerCase?.().includes(filters.batchNo.toLowerCase());
      const customerMatch =
        !filters.customer ||
        lot?.CUSTNAME?.toLowerCase?.().includes(filters.customer.toLowerCase());
      const fabricMatch =
        !filters.fabric ||
        lot?.FABRIC?.toLowerCase?.().includes(filters.fabric.toLowerCase()) ||
        lot?.STYLEITEM?.toLowerCase?.().includes(filters.fabric.toLowerCase());
      const statusMatch =
        !filters.status ||
        (filters.status === "completed" ? lot.ENDT : !lot.ENDT);

      let dateMatch = true;
      if (filters.dateFrom) {
        const startDate = new Date(lot.STDT);
        const fromDate = new Date(filters.dateFrom);
        dateMatch = dateMatch && startDate >= fromDate;
      }
      if (filters.dateTo) {
        const endDate = new Date(lot.ENDT || lot.STDT);
        const toDate = new Date(filters.dateTo);
        dateMatch = dateMatch && endDate <= toDate;
      }

      return (
        matchesSearch &&
        batchNoMatch &&
        customerMatch &&
        fabricMatch &&
        dateMatch &&
        statusMatch
      );
    });
  }, [apiResponse, searchQuery, filters]);

  const renderFilterModal = () => (
    <div className="modal-overlay" onClick={() => setShowFilterModal(false)}>
      <div className="filter-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{t.filterLots}</h3>
          <button
            className="bg-red-600 rounded-full text-white p-1"
            onClick={() => setShowFilterModal(false)}
          >
            <FiX size={20} />
          </button>
        </div>
        <div className="modal-content">
          {Object.entries({
            batchNo: t.batchNo,
            customer: t.customer,
            fabric: t.fabric,
          }).map(([key, label]) => (
            <div key={key} className="filter-group">
              <label className="filter-label">{label}</label>
              <input
                type="text"
                name={key}
                value={filters[key]}
                onChange={handleFilterChange}
                placeholder={`${t.filterBy} ${label.toLowerCase()}`}
                className="filter-input"
              />
            </div>
          ))}
        </div>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={resetFilters}>
            {t.resetFilters}
          </button>
          <button className="btn btn-primary" onClick={applyFilters}>
            {t.applyFilters}
          </button>
        </div>
      </div>
    </div>
  );

  const renderDetailView = () => {
    const mainItem = Array.isArray(selectedLot) ? selectedLot[0] : selectedLot;
    const isGrouped = Array.isArray(selectedLot) && selectedLot.length > 1;
    const totalQuantity = isGrouped
      ? selectedLot.reduce(
          (sum, item) => sum + (item.ACCEPTEDQTY ?? item.BATQTY),
          0,
        )
      : (mainItem.ACCEPTEDQTY ?? mainItem.BATQTY);

    return (
      <div className="detail-view-overlay" onClick={closeDetailView}>
        <div
          className="bg-white rounded-lg shadow-xl w-full max-w-4xl my-8 flex flex-col"
          onClick={(e) => e.stopPropagation()}
          style={{ maxHeight: "calc(100vh - 4rem)" }}
        >
          <div className="flex justify-between items-center bg-gray-100 px-4 py-3 border-b sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <StatusIndicator status={getStatus(mainItem)} />
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-gray-800 truncate">
                  {mainItem.BATCHNO}
                  {isGrouped && (
                    <span className="ml-2 text-sm text-gray-500">
                      ({selectedLot.length} {t.items})
                    </span>
                  )}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                  {mainItem.CUSTNAME}
                </p>
              </div>
            </div>
            <button
              className="text-gray-500 hover:text-red-500 flex-shrink-0"
              onClick={closeDetailView}
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {isGrouped && (
              <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                <h4 className="text-sm font-medium text-blue-800 mb-2">
                  {t.groupInfo}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">{t.totalQuantity}:</span>
                    <span className="ml-1 font-medium">
                      {totalQuantity.toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">{t.fabrics}:</span>
                    <span className="ml-1 font-medium">
                      {[
                        ...new Set(
                          selectedLot.map((item) => item.FABRIC).filter(Boolean),
                        ),
                      ].join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">{t.styleItems}:</span>
                    <span className="ml-1 font-medium">
                      {[
                        ...new Set(
                          selectedLot
                            .map((item) => item.STYLEITEM)
                            .filter(Boolean),
                        ),
                      ].join(", ") || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">{t.grnNumbers}:</span>
                    <span className="ml-1 font-medium">
                      {[...new Set(selectedLot.map((item) => item.GRNNO))].join(
                        ", ",
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
              <InfoItem label={t.color} value={mainItem.COLOR} />
              <InfoItem label={t.fabric} value={mainItem.FABRIC} />
              <InfoItem label={t.styleItem} value={mainItem.STYLEITEM} />
              <InfoItem label={t.route} value={mainItem.ROUTE} />
              <InfoItem label={t.grnNo} value={mainItem.GRNNO} />
              <InfoItem
                label={t.quantity}
                value={
                  isGrouped
                    ? `${(mainItem.ACCEPTEDQTY ?? mainItem.BATQTY).toFixed(2)} (${t.of} ${totalQuantity})`
                    : (mainItem.ACCEPTEDQTY ?? mainItem.BATQTY).toFixed(2)
                }
              />
              <InfoItem label={t.fromProcess} value={mainItem.FROMPROCESS} />
              <InfoItem label={t.toProcess} value={mainItem.PROCESSNAME} />
              <InfoItem label={t.partyDc} value={mainItem.PARTYDC} />
              <InfoItem
                label={t.prepareBy}
                value={
                  prepareLotDet?.find(
                    (value) => value.BATCHNO === mainItem.BATCHNO,
                  )?.PREPAREDBY || ""
                }
              />
            </div>

            {isGrouped && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  {t.allItemsInBatch}
                </h4>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left">{t.grnNo}</th>
                        <th className="px-3 py-2 text-left">{t.fabric}</th>
                        <th className="px-3 py-2 text-left">{t.styleItem}</th>
                        <th className="px-3 py-2 text-left">{t.quantity}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {selectedLot.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-3 py-2">{item.GRNNO}</td>
                          <td className="px-3 py-2">{item.FABRIC}</td>
                          <td className="px-3 py-2">{item.STYLEITEM}</td>
                          <td className="px-3 py-2">
                            {(item.ACCEPTEDQTY ?? item.BATQTY).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {mainItem.MACHINE ? (
                <ReadonlyField label={t.machine} value={mainItem.MACHINE} />
              ) : (
                <DropdownField
                  label={t.machine}
                  value={selectedMachine}
                  options={machineDet}
                  valueKey="MACHINENAME"
                  onChange={setSelectedMachine}
                  t={t}
                />
              )}

              <DropdownField
                label={t.contractor}
                value={selectedContractor}
                options={contractDet}
                valueKey="CONAME"
                onChange={setSelectedContractor}
                t={t}
              />
              <DateTimeInputExample
                setCurrentDateTime={setCurrentDateTime}
                currentDateTime={currentDateTime}
              />
            </div>

            {mainItem.REMARKS && (
              <div className="mt-4">
                <span className="block text-sm text-gray-600 mb-1">
                  {t.remarks}
                </span>
                <div className="bg-gray-50 p-2 rounded text-gray-700 text-sm border">
                  {mainItem.REMARKS}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 px-4 py-3 border-t bg-gray-50 sticky bottom-0">
            <button className="border text-gray-700 px-3 py-1.5 rounded hover:bg-gray-100 flex items-center text-sm">
              <FiEdit2 className="mr-1" size={16} /> {t.edit}
            </button>
            <button
              className="bg-[#2BA94C] text-white px-3 py-1.5 rounded hover:bg-green-600 flex items-center text-sm"
              onClick={() => markAsCompleted(mainItem)}
            >
              <FiCheckCircle className="mr-1" size={16} /> {t.complete}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCardsView = () => {
    const groupedData = filteredData.reduce((acc, item) => {
      const key = `${item.BATCHNO}_${item.PROCESSNAME}`;
      if (!acc[key]) {
        acc[key] = {
          ...item,
          items: [item],
          BATQTY: item.BATQTY,
          ACCEPTEDQTY: item.ACCEPTEDQTY ?? item.BATQTY,
          FABRIC: new Set(item.FABRIC ? [item.FABRIC] : []),
          STYLEITEM: new Set(item.STYLEITEM ? [item.STYLEITEM] : []),
          GRNNO: new Set([item.GRNNO]),
        };
      } else {
        acc[key].BATQTY += item.BATQTY;
        acc[key].ACCEPTEDQTY += item.ACCEPTEDQTY ?? item.BATQTY;
        if (item.FABRIC) acc[key].FABRIC.add(item.FABRIC);
        if (item.STYLEITEM) acc[key].STYLEITEM.add(item.STYLEITEM);
        acc[key].GRNNO.add(item.GRNNO);
        acc[key].items.push(item);
      }
      return acc;
    }, {});

    const processedData = Object.values(groupedData).map((group) => ({
      ...group,
      FABRIC: Array.from(group.FABRIC).join(", "),
      STYLEITEM: Array.from(group.STYLEITEM).join(", "),
      GRNNO: Array.from(group.GRNNO).join(", "),
    }));

    return (
      <div className="cards-view">
        {processedData.length > 0 ? (
          <div className="cards-grid">
            {processedData.map((item) => (
              <div
                key={item.IID}
                className={`lot-card ${getStatus(item)}`}
                onClick={() => handleLotClick(item.items)}
              >
                <div className="card-header">
                  <div className="flex items-center gap-2">
                    <StatusIndicator status={getStatus(item)} />
                    <span className="batch-no">{item.BATCHNO}</span>
                  </div>
                  <div className="card-date">{formatDate(item.STDT)}</div>
                </div>
                <div className="card-content">
                  {[
                    { label: t.customer, value: item.CUSTNAME },
                    { label: t.color, value: item.COLOR },
                    { label: t.fabric, value: item.FABRIC },
                    { label: t.styleItem, value: item.STYLEITEM },
                    { label: t.grnNo, value: item.GRNNO },
                    { label: t.quantity, value: item.ACCEPTEDQTY.toFixed(2) },
                    { label: t.fromProcess, value: item.FROMPROCESS },
                    {
                      label: t.toProcess,
                      value: item.PROCESSNAME,
                      highlight: true,
                    },
                    item.MACHINE != null && {
                      label: t.machine,
                      value: item.MACHINE,
                    },
                    { label: t.partyDc, value: item.PARTYDC },

                    {
                      label: t.lotPreparedBy,
                      value:
                        prepareLotDet?.find(
                          (value) => value.BATCHNO === item.BATCHNO,
                        )?.PREPAREDBY || "",
                    },
                  ].map((field, idx) => (
                    <div key={idx} className="card-row">
                      <span className="card-label">{field.label}</span>
                      <span
                        className={`${field.highlight ? "text-blue-600 font-semibold" : ""}`}
                      >
                        {field.value}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="card-actions">
                  <button
                    className="btn-icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLotClick(item.items);
                    }}
                    title={t.viewDetails}
                  >
                    <FiEye size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            hasData={apiResponse?.data?.length > 0}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={resetFilters}
          />
        )}
      </div>
    );
  };

  const renderTableView = () => {
    const groupedData = filteredData.reduce((acc, item) => {
      const key = `${item.BATCHNO}_${item.PROCESSNAME}`;

      if (!acc[key]) {
        acc[key] = {
          ...item,
          items: [item],
          BATQTY: item.BATQTY,
          ACCEPTEDQTY: item.ACCEPTEDQTY ?? item.BATQTY,
          FABRIC: new Set(item.FABRIC ? [item.FABRIC] : []),
          STYLEITEM: new Set(item.STYLEITEM ? [item.STYLEITEM] : []),
          GRNNO: new Set([item.GRNNO]),
          hasIncomplete: !item.ENDT,
          PARTYDC: new Set([item.PARTYDC]),
        };
      } else {
        acc[key].BATQTY += item.BATQTY;
        acc[key].ACCEPTEDQTY += item.ACCEPTEDQTY ?? item.BATQTY;
        if (item.FABRIC) acc[key].FABRIC.add(item.FABRIC);
        if (item.STYLEITEM) acc[key].STYLEITEM.add(item.STYLEITEM);
        acc[key].GRNNO.add(item.GRNNO);
        acc[key].PARTYDC.add(item.PARTYDC);
        acc[key].items.push(item);
        acc[key].hasIncomplete = acc[key].hasIncomplete || !item.ENDT;
      }
      return acc;
    }, {});

    const processedData = Object.values(groupedData).map((group) => ({
      ...group,
      FABRIC: Array.from(group.FABRIC).join(", "),
      STYLEITEM: Array.from(group.STYLEITEM).join(", "),
      GRNNO: Array.from(group.GRNNO).join(", "),
      PARTYDC: Array.from(group.PARTYDC).join(", "),
    }));

    return (
      <div className="table-view">
        <div className="table-wrapper">
          {processedData.length > 0 ? (
            <table className="lot-table w-full table-auto border-collapse">
              <thead className="bg-gray-100 text-gray-700 text-sm">
                <tr>
                  <th className="text-left px-4 py-2 min-w-[140px]">
                    {t.batchNo}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[160px]">
                    {t.customer}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[160px]">
                    {t.process}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[160px]">
                    {t.fabric}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[160px]">
                    {t.styleItem}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[120px]">
                    {t.grnNo}
                  </th>
                  <th className="text-right px-4 py-2 w-[80px]">{t.qty}</th>
                  <th className="text-left px-4 py-2 min-w-[120px]">
                    {t.status}
                  </th>
                  <th className="text-left px-4 py-2 min-w-[100px]">
                    {t.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm text-gray-800">
                {processedData.map((item) => (
                  <tr
                    key={item.IID}
                    onClick={() => handleLotClick(item.items)}
                    className="hover:bg-gray-50 cursor-pointer border-t"
                  >
                    <td className="px-4 py-2 font-medium">
                      <div className="flex items-center gap-2">
                        <StatusIndicator status={getStatus(item)} />
                        {item.BATCHNO}
                      </div>
                    </td>
                    <td className="px-4 py-2">{item.CUSTNAME}</td>
                    <td className="px-4 py-2 font-medium text-blue-600">
                      {item.PROCESSNAME}
                    </td>
                    <td className="px-4 py-2">{item.FABRIC}</td>
                    <td className="px-4 py-2">{item.STYLEITEM}</td>
                    <td className="px-4 py-2">{item.GRNNO}</td>
                    <td className="px-4 py-2 text-right">
                      {item.ACCEPTEDQTY.toFixed(2)}
                    </td>
                    <td className="px-4 py-2">
                      <span className={`status-badge ${getStatus(item)}`}>
                        {getStatus(item) === "completed"
                          ? t.completed
                          : t.inProgress}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-2">
                        <button
                          className="text-gray-500 hover:text-blue-600 p-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLotClick(item.items);
                          }}
                          title={t.viewDetails}
                        >
                          <FiEye size={16} />
                        </button>

                        {item.hasIncomplete && (
                          <button
                            className="text-green-600 hover:text-green-700 text-sm flex items-center gap-1 p-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              item.items.forEach((lotItem) => {
                                if (!lotItem.ENDT) markAsCompleted(lotItem);
                              });
                            }}
                            title={t.markAllCompleted}
                          >
                            <FiCheckCircle size={14} />
                            <span className="hidden md:inline">
                              {t.complete}
                            </span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <EmptyState
              hasData={apiResponse?.data?.length > 0}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={resetFilters}
            />
          )}
        </div>
      </div>
    );
  };
  const EmptyState = ({ hasData, hasActiveFilters, onResetFilters }) => (
    <div className="empty-state">
      <div className="empty-state-content">
        <div className="empty-state-icon">
          <FiSearch size={48} />
        </div>
        <h3 className="empty-state-title">
          {!hasData ? t.noDataAvailable : t.noLotsMatch}
        </h3>
        <p className="empty-state-description">
          {!hasData ? t.startByCreating : t.tryAdjusting}
        </p>
        {hasActiveFilters && (
          <button className="btn btn-primary" onClick={onResetFilters}>
            {t.clearFilters}
          </button>
        )}
      </div>
    </div>
  );

  if (isLoading) return <LoadingState t={t} />;
  if (error) return <ErrorState error={error} onRetry={refetch} t={t} />;
  if (hasDataError)
    return (
      <DataFormatError
        statusCode={apiResponse?.statusCode}
        onRetry={refetch}
        t={t}
      />
    );

  return (
    <div className="">
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="relative w-full max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 transition"
              />
            </div>
            <ViewModeToggle
              currentMode={viewMode}
              onChange={setViewMode}
              t={t}
            />
          </div>

          {filteredData.length > 0 && (
            <span className="bg-green-100 text-green-700 text-sm font-medium py-1 rounded-full">
              {filteredData.length} {filteredData.length === 1 ? t.lot : t.lots}
            </span>
          )}

          <div className="flex items-center gap-2">
            <FilterButton
              hasActiveFilters={hasActiveFilters}
              onClick={() => setShowFilterModal(true)}
            />
            <button
              onClick={refetch}
              className="p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-green-500 hover:text-white transition"
              title={t.refresh}
            >
              <FiRefreshCw size={18} />
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" ? renderTableView() : renderCardsView()}
      {showFilterModal && renderFilterModal()}
      {selectedLot && renderDetailView()}
    </div>
  );
};

const ViewModeToggle = ({ currentMode, onChange, t }) => (
  <>
    <button
      onClick={() => onChange("table")}
      className={`p-2 rounded-md border ${
        currentMode === "table"
          ? "bg-green-500 text-white"
          : "bg-gray-100 text-gray-700"
      } hover:bg-green-500 hover:text-white transition`}
      title={t.tableView}
    >
      <MdTableChart size={20} />
    </button>
    <button
      onClick={() => onChange("cards")}
      className={`p-2 rounded-md border ${
        currentMode === "cards"
          ? "bg-green-500 text-white"
          : "bg-gray-100 text-gray-700"
      } hover:bg-green-500 hover:text-white transition`}
      title={t.cardView}
    >
      <MdGridView size={20} />
    </button>
  </>
);

const FilterButton = ({ hasActiveFilters, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium ${
      hasActiveFilters
        ? "bg-green-600 text-white"
        : "border border-gray-300 text-gray-700"
    } hover:bg-green-500 hover:text-white transition`}
  >
    <FiFilter />
    {hasActiveFilters && (
      <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
    )}
  </button>
);

export default LoadingPreparation;
