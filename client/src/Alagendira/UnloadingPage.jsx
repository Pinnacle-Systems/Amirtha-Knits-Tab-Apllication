import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useMediaQuery } from "react-responsive";
import {
  useGetUnLoadingDetailQuery,
  useUpdateUnLoadingDetailMutation,
  useUpdateStopDetailMutation,
  useGetStopDetailQuery,
  useGetContractorDetailQuery,
  useGetMachineDetailQuery,
} from "../redux/services/LotDetailData";
import {
  FiFilter,
  FiRefreshCw,
  FiX,
  FiEdit2,
  FiCheckCircle,
  FiEye,
  FiSearch,
  FiXCircle,
  FiPlay,
} from "react-icons/fi";
import { MdTableChart, MdGridView } from "react-icons/md";
import { BsCheckCircleFill } from "react-icons/bs";
import Swal from "sweetalert2";
import "./LotPreparation.css";
import DateTimeInputExample, { getRailwayTime24 } from "./utils";
import { useLanguage } from "../Context/LanguageContext";

const translations = {
  en: {
    selectPrefix: "Select",
    noPrefix: "No",
    loadingData: "Loading loading data...",
    errorLoadingData: "Error loading data",
    unknownError: "Unknown error occurred",
    retry: "Retry",
    dataFormatError: "Data Format Error",
    unexpectedStatus: "Received unexpected status code:",
    selectMachineContractor: "Please select UnLoading Contractor and Date & Time",
    updatingLotStatus: "Updating lot status...",
    lotMarkedCompleted: "Lot marked as completed!",
    failedUpdateLot: "Failed to update lot. ",
    filterLots: "Filter Lots",
    batchNo: "Batch No",
    customer: "Customer",
    fabric: "Fabric",
    styleItem: "Style Item",
    filterByBatchNo: "Filter by batch no",
    filterByCustomer: "Filter by customer",
    filterByFabric: "Filter by fabric",
    resetFilters: "Reset Filters",
    applyFilters: "Apply Filters",
    machineStarted: "Machine started successfully",
    machineStopped: "Machine stopped successfully",
    failedStartMachine: "Failed to start machine",
    failedStopMachine: "Failed to stop machine",
    machineStoppedTitle: "Machine Stopped",
    reason: "Reason:",
    notSpecified: "Not specified",
    stoppedAt: "Stopped at:",
    actualStartTime: "Actual Start Time",
    startMachine: "Start Machine",
    stopReason: "Stop Reason",
    selectReason: "Select reason",
    powerFailure: "Power Failure",
    mechanicalIssue: "Mechanical Issue",
    maintenance: "Maintenance",
    other: "Other",
    reasonRemark: "Reason Remark",
    enterAdditionalDetails: "Enter additional details",
    actualStopTime: "Actual Stop Time",
    cancel: "Cancel",
    confirmStop: "Confirm Stop",
    stopMachine: "Stop Machine",
    color: "Color",
    quantity: "Quantity",
    process: "Process",
    partyDc: "Party Dc",
    recordId: "Record ID",
    allItemsInBatch: "All Items in This Batch",
    grnNo: "GRN No",
    machine: "Machine",
    contractor: "Contractor",
    unloadingContractor: "UnLoading Contractor",
    remarks: "Remarks",
    machineControls: "Machine Controls",
    edit: "Edit",
    complete: "Complete",
    processName: "Process Name",
    viewDetails: "View details",
    qty: "Qty",
    status: "Status",
    actions: "Actions",
    completed: "Completed",
    inProgress: "In Progress",
    markAllCompleted: "Mark all as completed",
    noLoadingData: "No Loading data available",
    noMatchingLots: "No lots match your search or filters",
    startCreatingLoading: "Start by creating a new Loading entry",
    adjustSearchFilters: "Try adjusting your search or filters",
    clearFilters: "Clear Filters",
    searchLots: "Search lots...",
    lotSingular: "lot",
    lotPlural: "lots",
    refreshData: "Refresh Data",
    tableView: "Table View",
    cardView: "Card View",
  },
  ta: {
    selectPrefix: "தேர்ந்தெடுக்கவும்",
    noPrefix: "இல்லை",
    loadingData: "லோடிங் தரவு ஏற்றப்படுகிறது...",
    errorLoadingData: "தரவை ஏற்றுவதில் பிழை",
    unknownError: "தெரியாத பிழை ஏற்பட்டது",
    retry: "மீண்டும் முயற்சிக்கவும்",
    dataFormatError: "தரவு வடிவமைப்பு பிழை",
    unexpectedStatus: "எதிர்பாராத நிலைக் குறியீடு:",
    selectMachineContractor:
      "அன்லோடிங் ஒப்பந்ததாரர் மற்றும் தேதி & நேரத்தைத் தேர்ந்தெடுக்கவும்",
    updatingLotStatus: "லாட் நிலை புதுப்பிக்கப்படுகிறது...",
    lotMarkedCompleted: "லாட் முடிந்ததாக குறிக்கப்பட்டது!",
    failedUpdateLot: "லாட்டைப் புதுப்பிக்க முடியவில்லை. ",
    filterLots: "லாட்களை வடிகட்டுக",
    batchNo: "பேட்ச் எண்",
    customer: "வாடிக்கையாளர்",
    fabric: "துணி",
    styleItem: "ஸ்டைல் ஐட்டம்",
    filterByBatchNo: "பேட்ச் எண் மூலம் வடிகட்டுக",
    filterByCustomer: "வாடிக்கையாளர் மூலம் வடிகட்டுக",
    filterByFabric: "துணி மூலம் வடிகட்டுக",
    resetFilters: "வடிப்பான்களை மீட்டமை",
    applyFilters: "வடிப்பான்களைப் பயன்படுத்து",
    machineStarted: "இயந்திரம் வெற்றிகரமாக தொடங்கப்பட்டது",
    machineStopped: "இயந்திரம் வெற்றிகரமாக நிறுத்தப்பட்டது",
    failedStartMachine: "இயந்திரத்தைத் தொடங்க முடியவில்லை",
    failedStopMachine: "இயந்திரத்தை நிறுத்த முடியவில்லை",
    machineStoppedTitle: "இயந்திரம் நிறுத்தப்பட்டது",
    reason: "காரணம்:",
    notSpecified: "குறிப்பிடப்படவில்லை",
    stoppedAt: "நிறுத்தப்பட்ட நேரம்:",
    actualStartTime: "உண்மையான தொடக்க நேரம்",
    startMachine: "இயந்திரத்தைத் தொடங்கு",
    stopReason: "நிறுத்தக் காரணம்",
    selectReason: "காரணத்தைத் தேர்ந்தெடுக்கவும்",
    powerFailure: "மின்சாரத் தடை",
    mechanicalIssue: "இயந்திரக் கோளாறு",
    maintenance: "பராமரிப்பு",
    other: "மற்றவை",
    reasonRemark: "காரணக் குறிப்பு",
    enterAdditionalDetails: "கூடுதல் விவரங்களை உள்ளிடவும்",
    actualStopTime: "உண்மையான நிறுத்த நேரம்",
    cancel: "ரத்து செய்",
    confirmStop: "நிறுத்தத்தை உறுதி செய்",
    stopMachine: "இயந்திரத்தை நிறுத்து",
    color: "நிறம்",
    quantity: "அளவு",
    process: "செயல்முறை",
    partyDc: "பார்ட்டி DC",
    recordId: "பதிவு ஐடி",
    allItemsInBatch: "இந்த பேட்சில் உள்ள அனைத்து பொருட்களும்",
    grnNo: "GRN எண்",
    machine: "இயந்திரம்",
    contractor: "ஒப்பந்ததாரர்",
    unloadingContractor: "அன்லோடிங் ஒப்பந்ததாரர்",
    remarks: "குறிப்புகள்",
    machineControls: "இயந்திரக் கட்டுப்பாடுகள்",
    edit: "திருத்து",
    complete: "முடி",
    processName: "செயல்முறை பெயர்",
    viewDetails: "விவரங்களைப் பார்",
    qty: "அளவு",
    status: "நிலை",
    actions: "செயல்கள்",
    completed: "முடிந்தது",
    inProgress: "நடைபெறுகிறது",
    markAllCompleted: "அனைத்தையும் முடிந்ததாகக் குறி",
    noLoadingData: "லோடிங் தரவு இல்லை",
    noMatchingLots:
      "உங்கள் தேடல் அல்லது வடிப்பான்களுக்கு பொருந்தும் லாட்கள் இல்லை",
    startCreatingLoading: "புதிய லோடிங் பதிவை உருவாக்குவதன் மூலம் தொடங்கவும்",
    adjustSearchFilters:
      "உங்கள் தேடல் அல்லது வடிப்பான்களை மாற்றி முயற்சிக்கவும்",
    clearFilters: "வடிப்பான்களை அழி",
    searchLots: "லாட்களைத் தேடு...",
    lotSingular: "லாட்",
    lotPlural: "லாட்கள்",
    refreshData: "தரவைப் புதுப்பி",
    tableView: "அட்டவணை காட்சி",
    cardView: "அட்டை காட்சி",
  },
  hi: {
    selectPrefix: "चुनें",
    noPrefix: "कोई नहीं",
    loadingData: "लोडिंग डेटा लोड हो रहा है...",
    errorLoadingData: "डेटा लोड करने में त्रुटि",
    unknownError: "अज्ञात त्रुटि हुई",
    retry: "पुनः प्रयास करें",
    dataFormatError: "डेटा प्रारूप त्रुटि",
    unexpectedStatus: "अप्रत्याशित स्थिति कोड प्राप्त हुआ:",
    selectMachineContractor: "कृपया अनलोडिंग ठेकेदार और दिनांक व समय चुनें",
    updatingLotStatus: "लॉट स्थिति अपडेट हो रही है...",
    lotMarkedCompleted: "लॉट पूर्ण के रूप में चिह्नित!",
    failedUpdateLot: "लॉट अपडेट करने में विफल। ",
    filterLots: "लॉट फ़िल्टर करें",
    batchNo: "बैच नं.",
    customer: "ग्राहक",
    fabric: "फ़ैब्रिक",
    styleItem: "स्टाइल आइटम",
    filterByBatchNo: "बैच नं. से फ़िल्टर करें",
    filterByCustomer: "ग्राहक से फ़िल्टर करें",
    filterByFabric: "फ़ैब्रिक से फ़िल्टर करें",
    resetFilters: "फ़िल्टर रीसेट करें",
    applyFilters: "फ़िल्टर लागू करें",
    machineStarted: "मशीन सफलतापूर्वक शुरू हुई",
    machineStopped: "मशीन सफलतापूर्वक रोकी गई",
    failedStartMachine: "मशीन शुरू करने में विफल",
    failedStopMachine: "मशीन रोकने में विफल",
    machineStoppedTitle: "मशीन रुकी हुई है",
    reason: "कारण:",
    notSpecified: "निर्दिष्ट नहीं",
    stoppedAt: "रुकने का समय:",
    actualStartTime: "वास्तविक प्रारंभ समय",
    startMachine: "मशीन शुरू करें",
    stopReason: "रोकने का कारण",
    selectReason: "कारण चुनें",
    powerFailure: "बिजली गुल",
    mechanicalIssue: "यांत्रिक खराबी",
    maintenance: "रखरखाव",
    other: "अन्य",
    reasonRemark: "कारण टिप्पणी",
    enterAdditionalDetails: "अतिरिक्त विवरण दर्ज करें",
    actualStopTime: "वास्तविक रुकने का समय",
    cancel: "रद्द करें",
    confirmStop: "रोकना सुनिश्चित करें",
    stopMachine: "मशीन रोकें",
    color: "रंग",
    quantity: "मात्रा",
    process: "प्रक्रिया",
    partyDc: "पार्टी DC",
    recordId: "रिकॉर्ड आईडी",
    allItemsInBatch: "इस बैच के सभी आइटम",
    grnNo: "GRN नं.",
    machine: "मशीन",
    contractor: "ठेकेदार",
    unloadingContractor: "अनलोडिंग ठेकेदार",
    remarks: "टिप्पणियाँ",
    machineControls: "मशीन नियंत्रण",
    edit: "संपादित करें",
    complete: "पूर्ण करें",
    processName: "प्रक्रिया का नाम",
    viewDetails: "विवरण देखें",
    qty: "मात्रा",
    status: "स्थिति",
    actions: "कार्रवाई",
    completed: "पूर्ण",
    inProgress: "प्रगति पर",
    markAllCompleted: "सभी को पूर्ण चिह्नित करें",
    noLoadingData: "कोई लोडिंग डेटा उपलब्ध नहीं",
    noMatchingLots: "आपकी खोज या फ़िल्टर से कोई लॉट मेल नहीं खाता",
    startCreatingLoading: "नई लोडिंग प्रविष्टि बनाकर शुरू करें",
    adjustSearchFilters: "अपनी खोज या फ़िल्टर बदलकर प्रयास करें",
    clearFilters: "फ़िल्टर साफ़ करें",
    searchLots: "लॉट खोजें...",
    lotSingular: "लॉट",
    lotPlural: "लॉट",
    refreshData: "डेटा रीफ़्रेश करें",
    tableView: "तालिका दृश्य",
    cardView: "कार्ड दृश्य",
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
  disabled,
  t,
}) => (
  <div className="flex flex-col">
    <label className="text-sm text-gray-600 mb-1">{label}</label>
    <select
      className="border p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#2BA94C] text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      <option value="">
        {t.selectPrefix} {label}
      </option>
      {options.map((item, idx) => (
        <option key={idx} value={item[valueKey]}>
          {item[valueKey]}
        </option>
      ))}
    </select>
  </div>
);
const ReadonlyField = ({ label, value, t }) => (
  <div className="flex flex-col">
    <label className="text-sm text-gray-600 mb-1">{label}</label>
    <div className="border p-2 rounded bg-gray-100 text-sm text-gray-700">
      {value || `${t.noPrefix} ${label}`}
    </div>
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
      <h3 className="error-title">{t.errorLoadingData}</h3>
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
        {t.unexpectedStatus} {statusCode}
      </p>
      <button onClick={onRetry} className="btn btn-primary">
        <FiRefreshCw className="mr-2" /> {t.retry}
      </button>
    </div>
  </div>
);

const UnLoadingPreparation = () => {
  const { lang } = useLanguage();
  const t = translations[lang] ?? translations.en;
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [viewMode, setViewMode] = useState(isMobile ? "cards" : "table");
  const [selectedLot, setSelectedLot] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMachine, setSelectedMachine] = useState("");
  const [selectedContractor, setSelectedContractor] = useState("");
  const [selectedUnContractor, setSelectedUnContractor] = useState("");

  const [currentDateTime, setCurrentDateTime] = useState("");

  const [filters, setFilters] = useState(FILTERS_INITIAL_STATE);

  const {
    data: apiResponse,
    error,
    isLoading,
    refetch,
  } = useGetUnLoadingDetailQuery();
  const { data: stopDetail } = useGetStopDetailQuery();
  const stopDetailList = stopDetail?.data;
  const [updateLot] = useUpdateUnLoadingDetailMutation();
  const [stoplotdet] = useUpdateStopDetailMutation();

  const [machineStatus, setMachineStatus] = useState({
    isRunning: false,
    isStopped: false,
    issue: "",
    manualTime: null,
    remarks: "",
  });

  const { data: ContractorData } = useGetContractorDetailQuery();

  const { data: MachineData, refetch: refetchMachine } =
    useGetMachineDetailQuery(
      { params: { PROCESSNAME: selectedLot?.PROCESSNAME } },
      { skip: !selectedLot?.PROCESSNAME },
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
    setSelectedUnContractor("");
    setCurrentDateTime("");
  }, []);
  const matchedItem = apiResponse?.data.filter((item) =>
    selectedLot?.some(
      (lot) =>
        lot.BATCHNO === item.BATCHNO && lot.PROCESSNAME === item.PROCESSNAME,
    ),
  );

  const markAsCompleted = async (lotData) => {
    if (!selectedUnContractor || !currentDateTime) {
      Swal.fire({
        icon: "warning",
        title: "Validation Warning",
        text: t.selectMachineContractor,
      });
      return;
    }

    try {
      const payload = {
        CONTRACTORNAME: selectedUnContractor,
        // STDTIME: new Date(currentDateTime).toISOString(),
        STDTIME: getRailwayTime24(currentDateTime),

        STATUS: "UNLOADING",
      };

      console.log("Submitting payload:", payload);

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
        text: t.failedUpdateLot + (err.data?.message || ""),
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
          {[
            {
              key: "batchNo",
              label: t.batchNo,
              placeholder: t.filterByBatchNo,
            },
            {
              key: "customer",
              label: t.customer,
              placeholder: t.filterByCustomer,
            },
            { key: "fabric", label: t.fabric, placeholder: t.filterByFabric },
          ].map(({ key, label, placeholder }) => (
            <div key={key} className="filter-group">
              <label className="filter-label">{label}</label>
              <input
                type="text"
                name={key}
                value={filters[key]}
                onChange={handleFilterChange}
                placeholder={placeholder}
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
    const stopDetail = stopDetailList?.find(
      (item) => item?.IID === selectedLot[0].IID,
    );
    const isStopped = stopDetail?.[0]?.STATUS === "STOP";
    const isRunning = !isStopped;
    const mainItem = Array.isArray(selectedLot) ? selectedLot[0] : selectedLot;
    const isGrouped = Array.isArray(selectedLot) && selectedLot.length > 1;
    const totalQuantity = isGrouped
      ? selectedLot.reduce(
          (sum, item) => sum + (item.ACCEPTEDQTY ?? item.BATQTY),
          0,
        )
      : (mainItem.ACCEPTEDQTY ?? mainItem.BATQTY);

    const hasStopRecord = stopDetailList.some(
      (item) => item?.IID === selectedLot?.[0]?.IID,
    );
    const handleLotAction = async () => {
      try {
        let payload = {
          CONTRACTORNAME: selectedLot?.CONTRACTOR1 || "",
          STDTIME: new Date().toISOString(),
        };

        if (!hasStopRecord) {
          payload = {
            ...payload,
            STATUS: "STOP",
            STOPREASON: machineStatus.issue,
            MANUAL_TIME: machineStatus.manualTime,
            REMARKS: machineStatus.remarks,
          };
        } else {
          payload = {
            ...payload,
            STATUS: "START",
            STOPREASON: "",
            MANUAL_TIME: machineStatus.manualTime,
            REMARKS: "",
          };
        }

        await stoplotdet({
          matchedItem,
          payload,
        }).unwrap();

        setMachineStatus((prev) => ({
          ...prev,
          isStopped: !prev.isStopped,
          isRunning: prev.isStopped,
          issue: prev.isStopped ? "" : prev.issue,
          showStopForm: false,
        }));

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: machineStatus.isStopped ? t.machineStarted : t.machineStopped,
        });
      } catch (error) {
        console.error("Failed to update machine status:", error);
        Swal.fire({
          icon: "error",
          title: "Failed",
          text: machineStatus.isStopped
            ? t.failedStartMachine
            : t.failedStopMachine,
        });
      }
    };

    const formatDateTime = (dateString) => {
      if (!dateString) return "N/A";
      const date = new Date(dateString);
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    // Machine Controls Render
    const renderMachineControls = () => {
      if (hasStopRecord) {
        return (
          <div className="space-y-3">
            <div className="bg-yellow-100 text-yellow-800 p-2 rounded text-sm">
              <p className="font-medium">{t.machineStoppedTitle}</p>
              <p>
                {t.reason} {stopDetail?.REMARKS || t.notSpecified}
              </p>
              {stopDetail?.STDT && (
                <p>
                  {t.stoppedAt} {formatDateTime(stopDetail.STDT)}
                </p>
              )}
            </div>

            <DateTimeInputExample
              setCurrentDateTime={(time) =>
                setMachineStatus((prev) => ({
                  ...prev,
                  manualTime: time,
                }))
              }
              currentDateTime={machineStatus.manualTime}
              label={t.actualStartTime}
            />

            <button
              className="w-full bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 flex items-center justify-center text-sm"
              onClick={() => handleLotAction("start")}
            >
              <FiPlay className="mr-2" /> {t.startMachine}
            </button>
          </div>
        );
      }

      if (machineStatus.showStopForm) {
        return (
          <>
            <div className="space-y-2">
              <label className="block text-sm text-gray-600">
                {t.stopReason}
              </label>
              <select
                className="w-full border p-2 rounded text-sm"
                value={machineStatus.issue}
                onChange={(e) =>
                  setMachineStatus((prev) => ({
                    ...prev,
                    issue: e.target.value,
                  }))
                }
                required
              >
                <option value="">{t.selectReason}</option>
                <option value="power_failure">{t.powerFailure}</option>
                <option value="mechanical_issue">{t.mechanicalIssue}</option>
                <option value="maintenance">{t.maintenance}</option>
                <option value="other">{t.other}</option>
              </select>
            </div>
            <div className="space-y-2 mt-2">
              <label className="block text-sm text-gray-600">
                {t.reasonRemark}
              </label>
              <input
                type="text"
                placeholder={t.enterAdditionalDetails}
                className="w-full border p-2 rounded text-sm"
                value={machineStatus.remarks}
                onChange={(e) =>
                  setMachineStatus((prev) => ({
                    ...prev,
                    remarks: e.target.value,
                  }))
                }
              />
            </div>

            <DateTimeInputExample
              setCurrentDateTime={(time) =>
                setMachineStatus((prev) => ({
                  ...prev,
                  manualTime: time,
                }))
              }
              currentDateTime={machineStatus.manualTime}
              label={t.actualStopTime}
            />

            <div className="flex gap-2">
              <button
                className="flex-1 bg-gray-500 text-white px-3 py-2 rounded hover:bg-gray-600 text-sm"
                onClick={() =>
                  setMachineStatus((prev) => ({
                    ...prev,
                    showStopForm: false,
                  }))
                }
              >
                {t.cancel}
              </button>
              <button
                className="flex-1 bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 flex items-center justify-center text-sm"
                onClick={() => handleLotAction("stop")}
                disabled={!machineStatus.issue}
              >
                {t.confirmStop}
              </button>
            </div>
          </>
        );
      }

      return (
        <button
          className="w-full bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700 flex items-center justify-center text-sm"
          onClick={() =>
            setMachineStatus((prev) => ({
              ...prev,
              showStopForm: true,
              manualTime: new Date().toISOString(),
            }))
          }
        >
          <FiXCircle className="mr-2" /> {t.stopMachine}
        </button>
      );
    };

    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-40 z-50 flex justify-center items-start pt-20 pb-8 px-2 overflow-y-auto"
        onClick={closeDetailView}
      >
        <div
          className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-2 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-between items-center bg-gray-100 px-4 py-3 border-b sticky top-0 z-10">
            <div className="flex items-center gap-2 min-w-0">
              <StatusIndicator status={getStatus(mainItem)} />
              <div className="min-w-0">
                <h3 className="text-lg font-semibold text-gray-800 truncate">
                  {mainItem.BATCHNO}
                </h3>
                <p className="text-xs text-gray-500 truncate">
                  {mainItem.CUSTNAME}
                </p>
              </div>
            </div>
            <button
              className="text-gray-500 hover:text-red-500 shrink-0"
              onClick={closeDetailView}
            >
              <FiX size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4 overflow-y-auto max-h-[70vh]">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-3">
              <InfoItem label={t.color} value={mainItem.COLOR} />
              <InfoItem label={t.fabric} value={mainItem.FABRIC} />
              <InfoItem label={t.styleItem} value={mainItem.STYLEITEM} />
              <InfoItem label={t.quantity} value={totalQuantity.toFixed(2)} />
              <InfoItem label={t.process} value={mainItem.PROCESSNAME} />
              <InfoItem label={t.partyDc} value={mainItem.PARTYDC} />
              {isStopped && (
                <InfoItem label={t.recordId} value={stopDetail?.IID} />
              )}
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
                            {item.ACCEPTEDQTY ?? item.BATQTY}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Contractor/Machine Info */}
            <div className="grid grid-cols-2 gap-4">
              <ReadonlyField
                label={t.machine}
                value={mainItem?.MACHINE}
                t={t}
              />
              <ReadonlyField
                label={t.contractor}
                value={mainItem?.CONTRACTOR}
                t={t}
              />

              <DropdownField
                label={t.unloadingContractor}
                value={selectedUnContractor}
                options={contractDet}
                valueKey="CONAME"
                onChange={setSelectedUnContractor}
                t={t}
              />
              <DateTimeInputExample
                setCurrentDateTime={setCurrentDateTime}
                currentDateTime={currentDateTime}
              />
            </div>

            {/* Remarks */}
            {selectedLot.REMARKS && (
              <div>
                <span className="block text-sm text-gray-600 mb-1">
                  {t.remarks}
                </span>
                <div className="bg-gray-50 p-2 rounded text-gray-700 text-sm border">
                  {selectedLot.REMARKS}
                </div>
              </div>
            )}

            {/* Machine Controls */}
            <div className="border-t pt-3">
              <h4 className="font-medium text-gray-800 mb-2">
                {t.machineControls}
              </h4>
              {renderMachineControls()}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between gap-2 px-4 py-3 border-t bg-gray-50 sticky bottom-0 z-10">
            <button
              className="flex-1 border text-gray-700 px-3 py-2 rounded hover:bg-gray-100 flex items-center justify-center text-sm"
              onClick={() => {
                /* Edit functionality */
              }}
            >
              <FiEdit2 className="mr-1" /> {t.edit}
            </button>

            <button
              className={`flex-1 px-3 py-2 rounded flex items-center justify-center text-sm
    ${hasStopRecord ? "bg-gray-400 cursor-not-allowed" : "bg-[#2BA94C] hover:bg-green-600 text-white"}`}
              onClick={() => markAsCompleted(selectedLot)}
              disabled={hasStopRecord}
            >
              <FiCheckCircle className="mr-1" /> {t.complete}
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
                    { label: t.quantity, value: item.ACCEPTEDQTY },
                    {
                      label: t.processName,
                      value: item.PROCESSNAME,
                      highlight: true,
                    },
                    { label: t.machine, value: item.MACHINE },
                    { label: t.partyDc, value: item.PARTYDC },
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
          {!hasData ? t.noLoadingData : t.noMatchingLots}
        </h3>
        <p className="empty-state-description">
          {!hasData ? t.startCreatingLoading : t.adjustSearchFilters}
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
                placeholder={t.searchLots}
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
            <span className="bg-green-100 text-green-700 text-sm font-medium py-1  rounded-full">
              {filteredData.length}{" "}
              {filteredData.length === 1 ? t.lotSingular : t.lotPlural}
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
              title={t.refreshData}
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

export default UnLoadingPreparation;
