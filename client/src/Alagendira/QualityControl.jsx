import React, { useState, useEffect } from "react";
import { useMediaQuery } from "react-responsive";
import {
  useGetQualityQuery,
  useUpdateQualityMutation,
  useGetDocIdQuery,
} from "../redux/services/QualityConntrol";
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
import { BsThreeDotsVertical, BsCheckCircleFill } from "react-icons/bs";
import "./LotPreparation.css";
import Swal from "sweetalert2";
import { useLanguage } from "../Context/LanguageContext";
import secureLocalStorage from "react-secure-storage";
import { InvalidateQualityControl } from "../redux/Dispatch/InvalidateQualityControl";
// ─── Translations ─────────────────────────────────────────────────────────────
const translations = {
  en: {
    // Search & views
    searchPlaceholder: "Search lots...",
    tableView: "Table View",
    cardView: "Card View",
    filter: "Filter",
    refresh: "Refresh Data",
    lot: "lot",
    lots: "lots",
    // Table & Card headers/labels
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
    status: "Status",
    actions: "Actions",
    viewDetails: "View details",
    complete: "Complete",
    markAllCompleted: "Mark all as completed",
    completed: "Completed",
    inProgress: "In Progress",
    pending: "Pending",
    // Detail view
    allItemsInBatch: "All Items in This Batch",
    contractor: "Contractor",
    remarks: "Remarks",
    remarksPlaceholder: "Enter remarks (optional)",
    editDetails: "Edit Details",
    select: "Select",
    acceptedQty: "Accepted Qty",
    rejectedQty: "Rejected Qty",
    save: "Save",
    update: "Update",
    // Filter modal
    filterLots: "Filter Lots",
    filterByBatchNo: "Filter by batch no",
    filterByCustomer: "Filter by customer",
    filterByFabric: "Filter by fabric",
    resetFilters: "Reset Filters",
    applyFilters: "Apply Filters",
    // Empty & Loading & Error states
    loadingData: "Loading lot preparation data...",
    errorLoading: "Error loading data",
    dataFormatError: "Data Format Error",
    retry: "Retry",
    noDataAvailable: "No Lot Preparation data available",
    noLotsMatch: "No lots match your search or filters",
    startByCreating: "Start by creating a new entry",
    tryAdjusting: "Try adjusting your search or filters",
    clearFilters: "Clear Filters",
    // Toast messages
    updatingLotStatus: "Updating lot status...",
    pleaseSelectContractor: "Please select Contractor",
    lotMarkedCompleted: "Lot marked as completed!",
    failedToUpdateLot: "Failed to update lot.",
  },
  ta: {
    searchPlaceholder: "லாட்களைத் தேடுங்கள்...",
    tableView: "அட்டவணைப் பார்வை",
    cardView: "கார்டு பார்வை",
    filter: "வடிகட்டு",
    refresh: "தரவை புதுப்பி",
    lot: "லாட்",
    lots: "லாட்கள்",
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
    status: "நிலை",
    actions: "செயல்கள்",
    viewDetails: "விவரங்களைக் காண்க",
    complete: "முடிக்கவும்",
    markAllCompleted: "அனைத்தையும் முடிந்ததாகக் குறிக்கவும்",
    completed: "முடிந்தது",
    inProgress: "செயலில் உள்ளது",
    pending: "நிலுவையில் உள்ளது",
    allItemsInBatch: "இந்த தொகுதியில் உள்ள அனைத்து உருப்படிகளும்",
    contractor: "ஒப்பந்தக்காரர்",
    remarks: "குறிப்புகள்",
    remarksPlaceholder: "குறிப்புகளை உள்ளிடவும் (விருப்பத்தேர்வு)",
    editDetails: "விவரங்களைத் திருத்தவும்",
    select: "தேர்ந்தெடு",
    acceptedQty: "ஏற்கப்பட்ட அளவு",
    rejectedQty: "நிராகரிக்கப்பட்ட அளவு",
    save: "சேமி",
    update: "புதுப்பி",
    filterLots: "லாட்களை வடிகட்டவும்",
    filterByBatchNo: "தொகுதி எண் மூலம் வடிகட்டவும்",
    filterByCustomer: "வாடிக்கையாளர் மூலம் வடிகட்டவும்",
    filterByFabric: "துணி மூலம் வடிகட்டவும்",
    resetFilters: "வடிகட்டிகளை மீட்டமை",
    applyFilters: "வடிகட்டிகளைப் பயன்படுத்து",
    loadingData: "லாட் தயாரிப்பு தரவு ஏற்றப்படுகிறது...",
    errorLoading: "தரவை ஏற்றுவதில் பிழை",
    dataFormatError: "தரவு வடிவமைப்பு பிழை",
    retry: "மீண்டும் முயற்சி செய்",
    noDataAvailable: "லாட் தயாரிப்பு தரவு எதுவும் கிடைக்கவில்லை",
    noLotsMatch: "உங்கள் தேடல் அல்லது வடிகட்டிகளுக்கு பொருந்தும் லாட்கள் இல்லை",
    startByCreating: "புதிய பதிவை உருவாக்குவதன் மூலம் தொடங்கவும்",
    tryAdjusting: "உங்கள் தேடல் அல்லது வடிகட்டிகளை மாற்ற முயற்சிக்கவும்",
    clearFilters: "வடிகட்டிகளை அழிக்கவும்",
    updatingLotStatus: "லாட் நிலை புதுப்பிக்கப்படுகிறது...",
    pleaseSelectContractor: "தயவுசெய்து ஒப்பந்தக்காரரைத் தேர்ந்தெடுக்கவும்",
    lotMarkedCompleted: "லாட் முடிந்ததாகக் குறிக்கப்பட்டது!",
    failedToUpdateLot: "லாட்டைப் புதுப்பிக்க முடியவில்லை.",
  },
  hi: {
    searchPlaceholder: "लॉट खोजें...",
    tableView: "तालिका दृश्य",
    cardView: "कार्ड दृश्य",
    filter: "फ़िल्टर",
    refresh: "डेटा रीफ़्रेश करें",
    lot: "लॉट",
    lots: "लॉट",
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
    status: "स्थिति",
    actions: "कार्रवाई",
    viewDetails: "विवरण देखें",
    complete: "पूर्ण करें",
    markAllCompleted: "सभी को पूर्ण चिह्नित करें",
    completed: "पूर्ण",
    inProgress: "प्रगति पर है",
    pending: "लंबित",
    allItemsInBatch: "इस बैच के सभी आइटम",
    contractor: "ठेकेदार",
    remarks: "टिप्पणियाँ",
    remarksPlaceholder: "टिप्पणी दर्ज करें (वैकल्पिक)",
    editDetails: "विवरण संपादित करें",
    select: "चुनें",
    acceptedQty: "स्वीकृत मात्रा",
    rejectedQty: "अस्वीकृत मात्रा",
    save: "सहेजें",
    update: "अपडेट करें",
    filterLots: "लॉट फ़िल्टर करें",
    filterByBatchNo: "बैच नंबर से फ़िल्टर करें",
    filterByCustomer: "ग्राहक द्वारा फ़िल्टर करें",
    filterByFabric: "कपड़े से फ़िल्टर करें",
    resetFilters: "फ़िल्टर रीसेट करें",
    applyFilters: "फ़िल्टर लागू करें",
    loadingData: "लॉट तैयारी डेटा लोड हो रहा है...",
    errorLoading: "डेटा लोड करने में त्रुटि",
    dataFormatError: "डेटा प्रारूप त्रुटि",
    retry: "पुनः प्रयास करें",
    noDataAvailable: "कोई लॉट तैयारी डेटा उपलब्ध नहीं है",
    noLotsMatch: "कोई लॉट आपकी खोज या फ़िल्टर से मेल नहीं खाता",
    startByCreating: "नई प्रविष्टि बनाकर शुरू करें",
    tryAdjusting: "अपनी खोज या फ़िल्टर समायोजित करने का प्रयास करें",
    clearFilters: "फ़िल्टर साफ़ करें",
    updatingLotStatus: "लॉट स्थिति अपडेट हो रही है...",
    pleaseSelectContractor: "कृपया ठेकेदार का चयन करें",
    lotMarkedCompleted: "लॉट पूर्ण के रूप में चिह्नित!",
    failedToUpdateLot: "लॉट अपडेट करने में विफल।",
  },
};

const QualityControl = () => {
  const { lang } = useLanguage();
  const t = translations[lang] ?? translations["en"];

  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [viewMode, setViewMode] = useState(isMobile ? "cards" : "table");
  const [selectedLot, setSelectedLot] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [docId, setDocId] = useState("");
  const [docNo, setDocNo] = useState("");
  const [docPrefix, setDocPrefix] = useState("");

  const filtersInitialState = {
    batchNo: "",
    customer: "",
    fabric: "",
    dateFrom: "",
    dateTo: "",
    status: "",
  };
  const loggedUser = secureLocalStorage.getItem(
    sessionStorage.getItem("sessionId") + "userId",
  );
  const userName =
    localStorage.getItem("userName") ||
    sessionStorage.getItem("userName") ||
    secureLocalStorage.getItem(
      sessionStorage.getItem("sessionId") + "userName",
    );
  const selectedBranch = secureLocalStorage.getItem("selectedBranchCode");

  const [filters, setFilters] = useState(filtersInitialState);

  const { data: apiResponse, error, isLoading, refetch } = useGetQualityQuery();
  const { data: docData, refetch: refetchDocId } = useGetDocIdQuery(
    { companyName: selectedBranch },
    { skip: !selectedBranch },
  );

  useEffect(() => {
    const dataList = docData?.data || docData; // handle if it's wrapped or not
    if (Array.isArray(dataList) && dataList.length > 0) {
      const docConf = dataList[0];
      if (
        docConf.PREFIX != null &&
        docConf.LASTNO != null &&
        docConf.ZEROPADDING != null
      ) {
        const nextNo = Number(docConf.LASTNO);
        const paddedNo = String(nextNo).padStart(
          Number(docConf.ZEROPADDING),
          "0",
        );
        setDocId(`${docConf.PREFIX}${paddedNo}`);
        setDocNo(paddedNo);
        setDocPrefix(docConf.PREFIX);
      }
    }
  }, [docData]);
  const [updateLot] = useUpdateQualityMutation();
  const filteredData =
    apiResponse?.statusCode === 0
      ? (apiResponse.data || []).filter((lot) => {
          const matchesSearch =
            !searchQuery ||
            lot?.BATCHNO?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
            lot?.CUSTNAME?.toLowerCase?.().includes(
              searchQuery.toLowerCase(),
            ) ||
            lot?.FABRIC?.toLowerCase?.().includes(searchQuery.toLowerCase()) ||
            lot?.STYLEITEM?.toLowerCase?.().includes(searchQuery.toLowerCase());

          const batchNoMatch =
            !filters.batchNo ||
            lot?.BATCHNO?.toLowerCase?.().includes(
              filters.batchNo.toLowerCase(),
            );
          const customerMatch =
            !filters.customer ||
            lot?.CUSTNAME?.toLowerCase?.().includes(
              filters.customer.toLowerCase(),
            );
          const fabricMatch =
            !filters.fabric ||
            lot?.FABRIC?.toLowerCase?.().includes(filters.fabric.toLowerCase()) ||
            lot?.STYLEITEM?.toLowerCase?.().includes(
              filters.fabric.toLowerCase(),
            );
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
        })
      : [];

  const hasDataError = !isLoading && !error && apiResponse?.statusCode !== 0;
  const hasActiveFilters =
    Object.values(filters).some((val) => val !== "") || searchQuery;

  useEffect(() => {
    setViewMode(isMobile ? "cards" : "table");
  }, [isMobile]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetFilters = () => {
    setFilters(filtersInitialState);
    setSearchQuery("");
  };

  const applyFilters = () => {
    setShowFilterModal(false);
  };

  const handleLotClick = (lot) => {
    setSelectedLot({
      ...lot,
      acceptedQty: lot?.ACCEPTEDQTY ?? "",
      rejectedQty: lot?.REJECTEDQTY ?? "",
      remarks: lot?.REMARKS ?? "",
    });
  };

  const closeDetailView = () => {
    setSelectedLot(null);
  };

  const validateQuantities = (lotData) => {
    const accepted = Number(lotData?.acceptedQty || 0);
    const rejected = Number(lotData?.rejectedQty || 0);
    const totalQty = Number(lotData?.BATQTY || 0);

    if (!Number.isFinite(accepted) || !Number.isFinite(rejected)) {
      return "Please enter valid numeric quantities.";
    }
    if (accepted < 0 || rejected < 0) {
      return "Accepted Qty and Rejected Qty cannot be negative.";
    }
    if (
      Math.round((accepted + rejected) * 1000) !== Math.round(totalQty * 1000)
    ) {
      return `Accepted Qty + Rejected Qty must equal Quantity (${totalQty.toFixed(2)}).`;
    }
    return null;
  };

  const markAsCompleted = async (lotData) => {
    const validationError = validateQuantities(lotData);
    if (validationError) {
      Swal.fire({
        icon: "warning",
        title: "Validation Warning",
        text: validationError,
      });
      return;
    }

    const isUpdate = lotData?.QUALITYTAKEN === "YES";

    try {
      await updateLot({
        IID: lotData?.IID,
        acceptedQty: lotData?.acceptedQty,
        rejectedQty: lotData?.rejectedQty,
        remarks: lotData?.remarks,
        loggedUser,
        userName,
        docId,
        docPrefix,
      }).unwrap();
      InvalidateQualityControl();
      refetch();
      refetchDocId();
      closeDetailView();
      Swal.fire({
        icon: "success",
        title: isUpdate ? "Updated!" : "Saved!",
        text: isUpdate
          ? "Quality details updated successfully."
          : "Quality details saved successfully.",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: isUpdate ? "Update Failed" : "Save Failed",
        text: err?.data?.message || t.failedToUpdateLot,
      });
      console.error("Failed to update lot:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">{t.loadingData}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h3 className="error-title">{t.errorLoading}</h3>
          <p className="error-message">
            {error.message || "Unknown error occurred"}
          </p>
          <button onClick={refetch} className="btn btn-primary">
            <FiRefreshCw className="mr-2" /> {t.retry}
          </button>
        </div>
      </div>
    );
  }

  if (hasDataError) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h3 className="error-title">{t.dataFormatError}</h3>
          <p className="error-message">
            Received unexpected status code: {apiResponse?.statusCode}
          </p>
          <button onClick={refetch} className="btn btn-primary">
            <FiRefreshCw className="mr-2" /> {t.retry}
          </button>
        </div>
      </div>
    );
  }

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
          <div className="filter-group">
            <label className="filter-label">{t.batchNo}</label>
            <input
              type="text"
              name="batchNo"
              value={filters.batchNo}
              onChange={handleFilterChange}
              placeholder={t.filterByBatchNo}
              className="filter-input"
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">{t.customer}</label>
            <input
              type="text"
              name="customer"
              value={filters.customer}
              onChange={handleFilterChange}
              placeholder={t.filterByCustomer}
              className="filter-input"
            />
          </div>
          <div className="filter-group">
            <label className="filter-label">{t.fabric}</label>
            <input
              type="text"
              name="fabric"
              value={filters.fabric}
              onChange={handleFilterChange}
              placeholder={t.filterByFabric}
              className="filter-input"
            />
          </div>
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
    const totalQuantity = selectedLot.BATQTY;
    const qtyError = validateQuantities(selectedLot);
    return (
      <div className="detail-view-overlay" onClick={closeDetailView}>
        <div
          className="detail-view-container"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="detail-view-header">
            <div className="flex items-center gap-3">
              <div>
                <h3 className="detail-title">{selectedLot.BATCHNO}</h3>
                <p className="detail-subtitle">{selectedLot.CUSTNAME}</p>
              </div>
            </div>
            <button className="detail-close-btn" onClick={closeDetailView}>
              <FiX size={20} />
            </button>
          </div>
          <div className="detail-view-content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 sm:gap-y-4">
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.color}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.COLOR || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.fabric}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.FABRIC || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.styleItem}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.STYLEITEM || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.route}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.ROUTE || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.grnNo}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.GRNNO || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.quantity}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {totalQuantity != null
                    ? Number(totalQuantity).toFixed(2)
                    : "0.00"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.partyDc}:
                </span>
                <span className="text-gray-900 break-words text-sm">
                  {selectedLot.PARTYDC || "-"}
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.acceptedQty} :
                </span>
                <span className="text-gray-900 break-words text-sm">
                  <input
                    type="number"
                    min="0"
                    value={selectedLot.acceptedQty}
                    onChange={(e) =>
                      setSelectedLot((prev) => ({
                        ...prev,
                        acceptedQty: e.target.value,
                      }))
                    }
                    className={`border ${qtyError ? "border-red-500" : "border-black"} rounded-lg px-2 text-right py-0.5 w-24`}
                  />
                </span>
              </div>
              <div className="flex items-baseline gap-2 min-w-0">
                <span className="font-medium text-gray-600 whitespace-nowrap flex-shrink-0 text-sm">
                  {t.rejectedQty} :
                </span>
                <span className="text-gray-900 break-words text-sm">
                  <input
                    type="number"
                    min="0"
                    value={selectedLot.rejectedQty}
                    onChange={(e) =>
                      setSelectedLot((prev) => ({
                        ...prev,
                        rejectedQty: e.target.value,
                      }))
                    }
                    className={`border ${qtyError ? "border-red-500" : "border-black"} rounded-lg px-2 text-right py-0.5 w-24`}
                  />
                </span>
              </div>
            </div>

            {qtyError && (
              <p className="text-red-600 text-xs font-medium mt-2">
                {qtyError}
              </p>
            )}

            <div className="mt-3">
              <label className="block font-medium text-gray-600 text-sm mb-1">
                {t.remarks}
              </label>
              <textarea
                rows={2}
                value={selectedLot.remarks ?? ""}
                onChange={(e) =>
                  setSelectedLot((prev) => ({
                    ...prev,
                    remarks: e.target.value,
                  }))
                }
                placeholder={t.remarksPlaceholder}
                className="w-full border border-black rounded-lg px-2 py-1 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#2BA94C]"
              />
            </div>
          </div>
          <div className="detail-view-actions">
            <button
              className="btn btn-primary"
              onClick={() => markAsCompleted(selectedLot)}
            >
              <FiCheckCircle className="mr-2" />
              {selectedLot?.QUALITYTAKEN === "YES" ? t.update : t.save}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCardsView = () => {
    return (
      <div className="cards-view">
        {filteredData.length > 0 ? (
          <div className="cards-grid">
            {filteredData.map((item) => (
              <div
                key={item.IID}
                className={`lot-card `}
                onClick={() => handleLotClick(item)}
              >
                <div className="card-header">
                  <div className="flex items-center gap-2">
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
                    {
                      label: t.quantity,
                      value:
                        item.BATQTY != null
                          ? Number(item.BATQTY).toFixed(2)
                          : "0.00",
                    },
                    {
                      label: t.processName,
                      value: item.PROCESSNAME,
                      highlight: true,
                    },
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
                      handleLotClick(item);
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
    return (
      <div className="table-view">
        <div className="table-wrapper">
          {filteredData.length > 0 ? (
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
                </tr>
              </thead>
              <tbody className="text-sm text-gray-800">
                {filteredData.map((item) => (
                  <tr
                    key={item.IID}
                    onClick={() => handleLotClick(item)}
                    className="hover:bg-gray-50 cursor-pointer border-t"
                  >
                    <td className="px-4 py-2 font-medium">
                      <div className="flex items-center gap-2">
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
                      {item.BATQTY != null
                        ? Number(item.BATQTY).toFixed(2)
                        : "0.00"}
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

  return (
    <div className="w-full">
      <div className="bg-white p-3 sm:p-4 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row flex-wrap justify-between items-stretch sm:items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0 sm:max-w-xs md:max-w-sm">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 text-sm border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-green-400 focus:border-green-400 transition"
              />
            </div>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-md border flex-shrink-0 ${
                viewMode === "table"
                  ? "bg-green-500 text-white"
                  : "bg-gray-100 text-gray-700"
              } hover:bg-green-500 hover:text-white transition`}
              title={t.tableView}
            >
              <MdTableChart size={20} />
            </button>
            <button
              onClick={() => setViewMode("cards")}
              className={`p-2 rounded-md border flex-shrink-0 ${
                viewMode === "cards"
                  ? "bg-green-500 text-white"
                  : "bg-gray-100 text-gray-700"
              } hover:bg-green-500 hover:text-white transition`}
              title={t.cardView}
            >
              <MdGridView size={20} />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
            {filteredData.length > 0 && (
              <span className="inline-flex items-center bg-green-100 text-green-700 text-xs sm:text-sm font-semibold px-2.5 sm:px-3 py-1 rounded-2xl shadow-sm whitespace-nowrap">
                {filteredData.length}{" "}
                {filteredData.length === 1 ? t.lot : t.lots}
              </span>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilterModal(true)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap ${
                  hasActiveFilters
                    ? "bg-green-600 text-white"
                    : "border border-gray-300 text-gray-700"
                } hover:bg-green-500 hover:text-white transition`}
                title={t.filter}
              >
                <FiFilter />
                {hasActiveFilters && (
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                )}
              </button>

              <button
                onClick={refetch}
                className="p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-green-500 hover:text-white transition flex-shrink-0"
                title={t.refresh}
              >
                <FiRefreshCw size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" ? renderTableView() : renderCardsView()}

      {showFilterModal && renderFilterModal()}
      {selectedLot && renderDetailView()}
    </div>
  );
};

export default QualityControl;
