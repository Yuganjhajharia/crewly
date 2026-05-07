"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import {
  Plus, Search, Edit, Loader2,
  Users, Filter, MapPin, Briefcase,
  Download, LayoutGrid, List,
  Clock, Globe, Upload, FileSpreadsheet, AlertCircle, CheckCircle, X
} from "lucide-react";
import { useState, useMemo, useRef } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { trpc } from "@/lib/trpc/client";
import ExcelJS from "exceljs";
import { EmptyState } from "@/components/ui/empty-state";
import { TRADES, SKILLS, LOCATIONS, RATE_TYPES, LOCATION_PREFERENCES, AVAILABILITY_TYPES } from "@/constants";

const RATE_LABELS: Record<string, string> = {
  hourly: "/ hr",
  daily: "/ day",
  monthly: "/ mo",
};

export default function BenchPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedTrade, setSelectedTrade] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedSkill, setSelectedSkill] = useState("all");
  const [selectedLocationPref, setSelectedLocationPref] = useState("all");
  const [selectedExperience, setSelectedExperience] = useState("all");
  const [selectedRateType, setSelectedRateType] = useState("all");
  const [locationSearch, setLocationSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvData, setCsvData] = useState<Record<string, string>[]>([]);
  const [csvError, setCsvError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: contractors = [], isLoading } = trpc.contractors.getMine.useQuery();
  const utils = trpc.useUtils();

  const toggleAvailability = trpc.contractors.updateAvailability.useMutation({
    onSuccess: () => {
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
    },
  });

  const bulkCreate = trpc.contractors.bulkCreate.useMutation({
    onSuccess: (data) => {
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
      setImportSuccess(`Successfully imported ${data.count} contractor${data.count !== 1 ? 's' : ''}!`);
      setCsvData([]);
      setTimeout(() => {
        setImportSuccess("");
        setShowImportModal(false);
      }, 2500);
    },
    onError: (err) => {
      setCsvError(err.message || "Failed to import contractors");
    },
  });

  const handleDownloadTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Contractors");

    // Define columns
    const columns = [
      { header: "name", key: "name", width: 25 },
      { header: "trade", key: "trade", width: 20 },
      { header: "primarySkill", key: "primarySkill", width: 20 },
      { header: "secondarySkills", key: "secondarySkills", width: 30 },
      { header: "experienceYears", key: "experienceYears", width: 15 },
      { header: "relevantExperience", key: "relevantExperience", width: 15 },
      { header: "location", key: "location", width: 20 },
      { header: "locationPreference", key: "locationPreference", width: 20 },
      { header: "specificLocations", key: "specificLocations", width: 30 },
      { header: "rateType", key: "rateType", width: 15 },
      { header: "rateAmount", key: "rateAmount", width: 15 },
      { header: "availabilityType", key: "availabilityType", width: 20 },
      { header: "availableFrom", key: "availableFrom", width: 20 },
      { header: "bio", key: "bio", width: 40 },
      { header: "resumeUrl", key: "resumeUrl", width: 40 },
    ];
    worksheet.columns = columns;

    // Style the header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE9ECEF' }
    };

    // Add sample row
    worksheet.addRow({
      name: "John Smith",
      trade: "Full Stack Developer",
      primarySkill: "React",
      secondarySkills: "Node.js, TypeScript",
      experienceYears: 8,
      relevantExperience: 5,
      location: "London",
      locationPreference: "onsite",
      specificLocations: "London, Manchester",
      rateType: "daily",
      rateAmount: 450,
      availabilityType: "immediate",
      availableFrom: "",
      bio: "Experienced full stack developer",
      resumeUrl: "https://example.com/resume.pdf"
    });

    // Add a hidden sheet for lookup values (prevents 255-character limit for dropdown strings)
    const lookupSheet = workbook.addWorksheet("Lookups");
    lookupSheet.state = "hidden";

    // Write lookup values to columns
    TRADES.forEach((val, i) => lookupSheet.getCell(i + 1, 1).value = val);
    SKILLS.forEach((val, i) => lookupSheet.getCell(i + 1, 2).value = val);
    LOCATIONS.forEach((val, i) => lookupSheet.getCell(i + 1, 3).value = val);
    LOCATION_PREFERENCES.forEach((val, i) => lookupSheet.getCell(i + 1, 4).value = val.value);
    RATE_TYPES.forEach((val, i) => lookupSheet.getCell(i + 1, 5).value = val.value);
    AVAILABILITY_TYPES.forEach((val, i) => lookupSheet.getCell(i + 1, 6).value = val.value);

    // Add Data Validation (Dropdowns) for 1000 rows
    for (let i = 2; i <= 1000; i++) {
      worksheet.getCell(`B${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$A$1:$A$${TRADES.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`C${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$B$1:$B$${SKILLS.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`D${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$B$1:$B$${SKILLS.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`G${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$C$1:$C$${LOCATIONS.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`H${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$D$1:$D$${LOCATION_PREFERENCES.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`I${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$C$1:$C$${LOCATIONS.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`J${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$E$1:$E$${RATE_TYPES.length}`],
        showErrorMessage: false,
      };

      worksheet.getCell(`L${i}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`Lookups!$F$1:$F$${AVAILABILITY_TYPES.length}`],
        showErrorMessage: false,
      };
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "crewly_import_template.xlsx";
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCSV = (text: string): Record<string, string>[] => {
    // Remove BOM if present (e.g. from Excel)
    const cleanText = text.replace(/^\uFEFF/, "");
    const lines = cleanText.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];
    
    // Lowercase headers for case-insensitive mapping
    const rawHeaders = lines[0].split(",");
    const headers = rawHeaders.map((h) => h.trim().replace(/^"|"$/g, "").toLowerCase());
    
    return lines.slice(1).map((line) => {
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      
      // Simple CSV parser that handles quoted commas
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === "," && !inQuotes) {
          values.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      const row: Record<string, string> = {};
      headers.forEach((h, i) => {
        // Remove quotes from values
        let val = values[i] || "";
        val = val.replace(/^"|"$/g, "").trim();
        row[h] = val;
      });
      return row;
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvError("");
    setImportSuccess("");
    const file = e.target.files?.[0];
    if (!file) return;
    
    const isXlsx = file.name.toLowerCase().endsWith(".xlsx");
    const isCsv = file.name.toLowerCase().endsWith(".csv");

    if (!isXlsx && !isCsv) {
      setCsvError("Please upload a .xlsx or .csv file");
      return;
    }
    
    if (isCsv) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        const rows = parseCSV(text);
        processParsedRows(rows);
      };
      reader.readAsText(file);
    } else if (isXlsx) {
      try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
        const worksheet = workbook.getWorksheet(1);
        const rows: Record<string, string>[] = [];
        
        if (worksheet) {
          const headers: string[] = [];
          worksheet.getRow(1).eachCell((cell) => {
            headers.push((cell.value?.toString() || "").trim().toLowerCase());
          });

          worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header
            const rowData: Record<string, string> = {};
            headers.forEach((header, index) => {
              const cell = row.getCell(index + 1);
              rowData[header] = cell.value?.toString() || "";
            });
            rows.push(rowData);
          });
        }
        processParsedRows(rows);
      } catch (err) {
        setCsvError("Error parsing XLSX file. Please make sure it's valid.");
      }
    }
    e.target.value = "";
  };

  const processParsedRows = (rows: Record<string, string>[]) => {
    if (rows.length === 0) {
      setCsvError("No valid data rows found in file");
      return;
    }
    
    // Validate required fields (using lowercased keys)
    const missing = rows.findIndex((r) => !r.name || !r.trade || !r.primaryskill || !r.rateamount || !(r.resumeurl || r.resumeUrl));
    if (missing !== -1) {
      setCsvError(`Row ${missing + 2}: Missing required field (name, trade, primarySkill, rateAmount, or resumeUrl)`);
      return;
    }
    setCsvData(rows);
  };

  const handleImportSubmit = () => {
    if (csvData.length === 0) return;
    setCsvError("");
    const parsed = csvData.map((row) => ({
      name: row.name,
      trade: row.trade,
      primarySkill: row.primaryskill || row.primarySkill,
      secondarySkills: (row.secondaryskills || row.secondarySkills || "").split(",").map((s) => s.trim()).filter(Boolean),
      experienceYears: parseInt(row.experienceyears || row.experienceYears) || 0,
      relevantExperience: row.relevantexperience || row.relevantExperience ? parseInt(row.relevantexperience || row.relevantExperience) : undefined,
      location: row.location || "Not specified",
      locationPreference: (["offshore", "onsite", "both(offshore/onsite)"].includes(row.locationpreference || row.locationPreference) ? (row.locationpreference || row.locationPreference) : "both(offshore/onsite)") as "offshore" | "onsite" | "both(offshore/onsite)",
      specificLocations: (row.specificlocations || row.specificLocations || "").split(",").map((s) => s.trim()).filter(Boolean),
      rateType: (["hourly", "daily", "monthly"].includes(row.ratetype || row.rateType) ? (row.ratetype || row.rateType) : "daily") as "hourly" | "daily" | "monthly",
      rateAmount: parseInt(row.rateamount || row.rateAmount) || 1,
      availabilityType: ((row.availabilitytype || row.availabilityType) === "scheduled" ? "scheduled" : "immediate") as "immediate" | "scheduled",
      availableFrom: row.availablefrom || row.availableFrom || undefined,
      bio: row.bio || undefined,
      resumeUrl: row.resumeurl || row.resumeUrl,
    }));
    bulkCreate.mutate({ contractors: parsed });
  };

  const filtered = useMemo(() => {
    return contractors.filter((c) => {
      const matchesSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.trade.toLowerCase().includes(search.toLowerCase()) ||
        (c.primarySkill || "").toLowerCase().includes(search.toLowerCase()) ||
        c.skills?.some(s => s.toLowerCase().includes(search.toLowerCase())) ||
        c.secondarySkills?.some(s => s.toLowerCase().includes(search.toLowerCase()));

      const isAvailableNow = c.availabilityType === "immediate" || c.isAvailable;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "available" && isAvailableNow) ||
        (statusFilter === "assigned" && !isAvailableNow);
        
      const matchesTrade = selectedTrade === "all" || c.trade === selectedTrade;
      const matchesLocation = selectedLocation === "all" || c.location === selectedLocation;
      const matchesSkill = selectedSkill === "all" || c.primarySkill === selectedSkill;
      const matchesLocationPref = selectedLocationPref === "all" ||
        c.locationPreference === selectedLocationPref ||
        c.locationPreference === "both(offshore/onsite)";

      const exp = c.experienceYears || 0;
      const matchesExperience =
        selectedExperience === "all" ||
        (selectedExperience === "0-2" && exp <= 2) ||
        (selectedExperience === "3-5" && exp >= 3 && exp <= 5) ||
        (selectedExperience === "6-10" && exp >= 6 && exp <= 10) ||
        (selectedExperience === "10+" && exp > 10);

      const matchesRateType =
        selectedRateType === "all" || (c.rateType || "daily") === selectedRateType;

      return matchesSearch && matchesStatus && matchesTrade && matchesLocation && matchesSkill && matchesLocationPref && matchesExperience && matchesRateType;
    });
  }, [contractors, search, statusFilter, selectedTrade, selectedLocation, selectedSkill, selectedLocationPref, selectedExperience, selectedRateType]);



  const getRateDisplay = (c: typeof contractors[0]) => {
    const amount = c.rateAmount || c.dayRate || 0;
    const type = c.rateType || "daily";
    return { amount, label: RATE_LABELS[type] || "/ day" };
  };

  const getAvailabilityInfo = (c: typeof contractors[0]) => {
    if (c.availabilityType === "immediate" || c.isAvailable) {
      return { label: "Available", type: "available" as const };
    }
    if (c.availableFrom) {
      const date = new Date(c.availableFrom);
      return {
        label: `Avail. ${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
        type: "scheduled" as const
      };
    }
    return { label: "Assigned", type: "assigned" as const };
  };

  const handleExportCSV = () => {
    if (!contractors.length) return;

    const headers = ["Name", "Trade", "Primary Skill", "Secondary Skills", "Total Experience", "Relevant Experience", "Rate Type", "Rate Amount", "Base Location", "Location Preference", "Availability", "Available From", "Bio", "Resume URL"];
    const rows = contractors.map(c => [
      `"${c.name}"`,
      `"${c.trade}"`,
      `"${c.primarySkill || c.trade}"`,
      `"${(c.secondarySkills || c.skills || []).join(', ')}"`,
      c.experienceYears,
      c.relevantExperience || c.experienceYears,
      c.rateType || "daily",
      c.rateAmount || c.dayRate || 0,
      `"${c.location}"`,
      c.locationPreference || "both(offshore/onsite)",
      c.availabilityType || (c.isAvailable ? "immediate" : "scheduled"),
      c.availableFrom ? new Date(c.availableFrom).toISOString().split('T')[0] : "",
      `"${(c.bio || '').replace(/"/g, '""')}"`,
      `"${c.resumeUrl || ''}"`
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `bench_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="text-text-secondary font-medium mt-4 animate-pulse">Loading your bench...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
            <Users size={14} /> Global Roster
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">My Bench</h1>
          <p className="text-text-secondary mt-1 text-lg">
            Manage your resource profiles, availability, and assignments.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            className="gap-2 shadow-sm font-semibold h-11 hidden sm:flex"
            onClick={() => { setCsvData([]); setCsvError(""); setImportSuccess(""); setShowImportModal(true); }}
          >
            <Upload size={18} /> Import XLSX/CSV
          </Button>
          <Button
            variant="secondary"
            className="gap-2 shadow-sm font-semibold h-11 hidden sm:flex"
            onClick={handleExportCSV}
          >
            <Download size={18} /> Export CSV
          </Button>
          <Link href="/dashboard/add-contractor">
            <Button className="gap-2 shadow-md h-11 px-6 group hover:shadow-lg transition-all hover:-translate-y-0.5">
              <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
              Onboard Resource
            </Button>
          </Link>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col gap-3">
        <Card className="p-4 border-border/50 bg-white/50 backdrop-blur-sm shadow-sm flex flex-col lg:flex-row gap-4 justify-between items-center rounded-2xl">
          <div className="relative flex-1 w-full max-w-xl">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search by name, trade, or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-white text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-sm"
            />
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0 hide-scrollbar justify-between sm:justify-end">
            <div className="flex p-1 bg-bg-section rounded-xl border border-border shrink-0 hidden sm:flex">
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-primary shadow-sm border border-border/50" : "text-text-secondary hover:bg-black/5"}`}
              >
                <List size={18} />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white text-primary shadow-sm border border-border/50" : "text-text-secondary hover:bg-black/5"}`}
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>
        </Card>

        {/* Global Filters Panel */}

      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <EmptyState
          title={contractors.length === 0 ? "Your bench is empty" : "No matches found"}
          description={contractors.length === 0
            ? "Start building your agency's roster by onboarding your first contractor."
            : `We couldn't find any contractors matching "${search}". Try adjusting your filters.`}
          imageSrc="/illustrations/empty-bench.png"
          primaryAction={contractors.length === 0 ? {
            label: "Onboard Your First Resource",
            onClick: () => window.location.href = '/dashboard/add-contractor',
          } : undefined}
          secondaryAction={contractors.length !== 0 ? {
            label: "Clear Filters",
            onClick: () => { setSearch(""); setStatusFilter("all"); setSelectedTrade("all"); setSelectedLocation("all"); setSelectedSkill("all"); setSelectedLocationPref("all"); setSelectedExperience("all"); setSelectedRateType("all"); }
          } : undefined}
        />
      )}

      {/* Grid View */}
      {viewMode === "grid" && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((contractor) => {
            const rate = getRateDisplay(contractor);
            const availability = getAvailabilityInfo(contractor);

            return (
              <Card key={contractor.id} className="overflow-hidden group hover:border-primary/30 shadow-[0_2px_12px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgb(0,0,0,0.06)] transition-all duration-300 flex flex-col bg-white border border-border/60 rounded-2xl">
                <div className="p-5 pb-0 flex justify-between items-start gap-4">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-full border border-border shadow-sm flex items-center justify-center relative shrink-0 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent"></div>
                      <span className="text-primary font-bold text-sm tracking-tight relative z-10">
                        {contractor.name.split(" ").map((n) => n[0]).join("").substring(0, 2)}
                      </span>
                      {/* Status Indicator */}
                      <div className={`absolute bottom-0 left-0 right-0 h-1.5 ${availability.type === 'available' ? 'bg-emerald-500' : availability.type === 'scheduled' ? 'bg-blue-500' : 'bg-amber-500'}`}></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-text-primary hover:text-primary transition-colors truncate">
                        {contractor.name}
                      </h3>
                      <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest mt-0.5 truncate">{contractor.trade}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-text-primary tracking-tight">{formatCurrency(rate.amount)}</p>
                    <p className="text-[9px] font-bold text-text-muted uppercase tracking-widest leading-none mt-0.5">{rate.label}</p>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col pt-4">
                  <div className="flex flex-col gap-2.5 mb-5 bg-bg-main/50 rounded-xl p-3.5 border border-border/50">
                    <div className="flex items-center text-xs font-medium text-text-secondary gap-2.5">
                      <MapPin size={14} className="text-primary/60 shrink-0" />
                      <span className="truncate">{contractor.location}</span>
                    </div>
                    <div className="flex items-center text-xs font-medium text-text-secondary gap-2.5">
                      <Briefcase size={14} className="text-primary/60 shrink-0" />
                      <span>{contractor.experienceYears} Yrs Total{contractor.relevantExperience ? `, ${contractor.relevantExperience} Yrs Relevant` : ''}</span>
                    </div>
                    <div className="flex items-center text-xs font-medium text-text-secondary gap-2.5">
                      <Globe size={14} className="text-primary/60 shrink-0" />
                      <span className="capitalize">{contractor.locationPreference === "both(offshore/onsite)" ? "Both (Onsite, Offshore)" : contractor.locationPreference || "Both (Onsite, Offshore)"}</span>
                    </div>
                    <div className="flex items-center text-xs font-medium text-text-secondary gap-2.5">
                      <Clock size={14} className="text-primary/60 shrink-0" />
                      <span>{availability.label}</span>
                    </div>
                  </div>

                  {/* Primary Skill Badge */}
                  <div className="mb-2">
                    {contractor.primarySkill && (
                      <span className="px-2.5 py-1 bg-primary/10 border border-primary/20 rounded-md text-[10px] font-bold text-primary tracking-wide">
                        ★ {contractor.primarySkill}
                      </span>
                    )}
                  </div>

                  {/* Secondary Skills */}
                  <div className="flex flex-wrap gap-1.5 mb-6 mt-auto">
                    {(contractor.secondarySkills || contractor.skills || []).slice(0, 3).map((s) => (
                      <span key={s} className="px-2.5 py-1 bg-white border border-border shadow-sm rounded-md text-[10px] font-semibold text-text-primary tracking-wide">
                        {s}
                      </span>
                    ))}
                    {(contractor.secondarySkills || contractor.skills || []).length > 3 && (
                      <span className="px-2.5 py-1 bg-bg-section border border-transparent rounded-md text-[10px] font-bold text-text-muted">
                        +{(contractor.secondarySkills || contractor.skills || []).length - 3}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border/60">
                    <Button
                      variant="secondary"
                      className={`h-9 text-xs font-bold gap-1.5 px-0 shadow-sm border ${availability.type !== 'available' ? 'bg-amber-500/10 text-amber-700 border-amber-500/20 hover:bg-amber-500/20' : 'bg-transparent border-input hover:border-primary/40 text-text-secondary hover:text-primary'}`}
                      disabled={toggleAvailability.isPending}
                      onClick={() => toggleAvailability.mutate({
                        contractorId: contractor.id,
                        availabilityType: availability.type === 'available' ? 'scheduled' : 'immediate',
                      })}
                    >
                      <span className={`w-1.5 h-1.5 shrink-0 rounded-full ${availability.type === 'available' ? 'bg-border group-hover:bg-primary/40' : 'bg-amber-500 animate-pulse'}`}></span>
                      {availability.type === 'available' ? "Assign" : "Activate"}
                    </Button>
                    <Link href={`/dashboard/contractors/${contractor.id}`} className="block">
                      <Button className="w-full h-9 text-xs font-bold px-0 shadow-sm gap-1.5 bg-primary text-white hover:bg-primary/90">
                        View Profile
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* List View — Enhanced Excel-like table */}
      {viewMode === "list" && filtered.length > 0 && (
        <Card className="overflow-hidden border-border/50 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-section/50 border-b border-border text-xs font-bold text-text-secondary uppercase tracking-wider">
                  <th className="p-4 pl-6 rounded-tl-xl whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Resource
                          {selectedTrade !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedTrade("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-52 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <DropdownMenuRadioGroup value={selectedTrade} onValueChange={setSelectedTrade}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All Trades</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          {TRADES.map(t => (
                            <DropdownMenuRadioItem key={t} value={t} className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">{t}</DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Primary Skill
                          {selectedSkill !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedSkill("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-52 bg-white border border-border/60 shadow-xl rounded-xl p-1 max-h-64 overflow-y-auto">
                        <DropdownMenuRadioGroup value={selectedSkill} onValueChange={setSelectedSkill}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All Skills</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          {SKILLS.map(s => (
                            <DropdownMenuRadioItem key={s} value={s} className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">{s}</DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Experience
                          {selectedExperience !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedExperience("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-44 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <DropdownMenuRadioGroup value={selectedExperience} onValueChange={setSelectedExperience}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All Experience</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          <DropdownMenuRadioItem value="0-2" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">0 – 2 years</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="3-5" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">3 – 5 years</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="6-10" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">6 – 10 years</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="10+" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">10+ years</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Rate
                          {selectedRateType !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedRateType("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-40 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <DropdownMenuRadioGroup value={selectedRateType} onValueChange={setSelectedRateType}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All Rate Types</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          <DropdownMenuRadioItem value="hourly" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Hourly</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="daily" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Daily</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="monthly" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Monthly</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu onOpenChange={(open) => { if (!open) setLocationSearch(""); }}>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Location
                          {selectedLocation !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedLocation("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-52 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <div className="px-2 pt-1 pb-2">
                          <input
                            autoFocus
                            placeholder="Search cities..."
                            value={locationSearch}
                            onChange={(e) => setLocationSearch(e.target.value)}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="w-full h-7 px-2.5 text-xs rounded-lg border border-border bg-bg-section focus:outline-none focus:border-primary"
                          />
                        </div>
                        <div className="max-h-56 overflow-y-auto">
                          <DropdownMenuRadioGroup value={selectedLocation} onValueChange={setSelectedLocation}>
                            <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All Locations</DropdownMenuRadioItem>
                            <div className="my-1 border-t border-border/50" />
                            {LOCATIONS.filter(l => l.toLowerCase().includes(locationSearch.toLowerCase())).map(l => (
                              <DropdownMenuRadioItem key={l} value={l} className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">{l}</DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Location Preference
                          {selectedLocationPref !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setSelectedLocationPref("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-44 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <DropdownMenuRadioGroup value={selectedLocationPref} onValueChange={setSelectedLocationPref}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          <DropdownMenuRadioItem value="onsite" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Onsite</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="offshore" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Offshore</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="both(offshore/onsite)" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Both</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 whitespace-nowrap">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-pointer hover:text-text-primary transition-colors select-none">
                          Status
                          {statusFilter !== "all" ? (
                            <button onClick={(e) => { e.stopPropagation(); setStatusFilter("all"); }} className="ml-0.5 text-primary hover:text-red-500 transition-colors"><X size={11} strokeWidth={3} /></button>
                          ) : (
                            <Filter size={11} />
                          )}
                        </div>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-40 bg-white border border-border/60 shadow-xl rounded-xl p-1">
                        <DropdownMenuRadioGroup value={statusFilter} onValueChange={setStatusFilter}>
                          <DropdownMenuRadioItem value="all" className="cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-text-secondary hover:bg-bg-section hover:text-text-primary">All</DropdownMenuRadioItem>
                          <div className="my-1 border-t border-border/50" />
                          <DropdownMenuRadioItem value="available" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Available</DropdownMenuRadioItem>
                          <DropdownMenuRadioItem value="assigned" className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-bg-section">Assigned</DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="p-4 pr-6 rounded-tr-xl text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map((contractor) => {
                  const rate = getRateDisplay(contractor);
                  const availability = getAvailabilityInfo(contractor);

                  return (
                    <tr key={contractor.id} className="hover:bg-bg-main/50 transition-colors group">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center font-bold text-primary text-sm shadow-sm border border-primary/10">
                            {contractor.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div>
                            <div className="font-bold text-text-primary text-sm group-hover:text-primary transition-colors">{contractor.name}</div>
                            <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide mt-0.5">{contractor.trade}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-primary/10 border border-primary/20 rounded text-[10px] font-bold text-primary">
                          {contractor.primarySkill && contractor.primarySkill !== contractor.trade ? contractor.primarySkill : contractor.trade}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-sm font-semibold text-text-primary">{contractor.experienceYears} yrs</div>
                        {contractor.relevantExperience && (
                          <div className="text-[10px] text-text-muted font-medium">{contractor.relevantExperience} yrs relevant</div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="text-sm font-semibold text-text-primary">{formatCurrency(rate.amount)}</div>
                        <div className="text-[10px] text-text-muted font-medium uppercase">{(contractor.rateType || 'daily')}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-xs text-text-secondary flex items-center gap-1">
                          <MapPin size={10} /> {contractor.location}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-medium text-text-secondary whitespace-nowrap">
                          {contractor.locationPreference === "both(offshore/onsite)" ? "Both (Onsite, Offshore)" : (contractor.locationPreference === "offshore" ? "Offshore" : contractor.locationPreference || "Both (Onsite, Offshore)")}
                        </span>
                      </td>
                      <td className="p-4">
                        <Badge
                          variant={availability.type === "available" ? "available" : "assigned"}
                          className="border text-[10px]"
                        >
                          {availability.label}
                        </Badge>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary" size="sm"
                            onClick={() => toggleAvailability.mutate({
                              contractorId: contractor.id,
                              availabilityType: availability.type === 'available' ? 'scheduled' : 'immediate',
                            })}
                            className="h-8 w-8 p-0"
                            title="Toggle Status"
                          >
                            <Edit size={14} className="text-text-muted" />
                          </Button>
                          <Link href={`/dashboard/contractors/${contractor.id}`}>
                            <Button size="sm" className="h-8 px-4 text-xs font-bold">View</Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setShowImportModal(false)}>
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white shadow-2xl rounded-2xl" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <FileSpreadsheet size={22} className="text-primary" /> Import Contractors via XLSX/CSV
                  </h2>
                  <p className="text-sm text-text-secondary mt-1">Upload an XLSX or CSV file to bulk-add resources to your bench.</p>
                </div>
                <button onClick={() => setShowImportModal(false)} className="p-2 hover:bg-bg-section rounded-xl transition-colors">
                  <X size={20} className="text-text-muted" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Step 1: Download Template */}
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl">
                <h3 className="text-sm font-bold text-blue-900 mb-1">Step 1: Download the XLSX template</h3>
                <p className="text-xs text-blue-700 mb-3">Use our professional template with dropdowns to format your data correctly. Required: name, trade, primarySkill, rateAmount, and resumeUrl.</p>
                <Button variant="secondary" className="gap-2 h-9 text-xs font-bold border-blue-300 text-blue-700 hover:bg-blue-100" onClick={handleDownloadTemplate}>
                  <Download size={14} /> Download Template
                </Button>
              </div>

              {/* Step 2: Upload */}
              <div>
                <h3 className="text-sm font-bold text-text-primary mb-2">Step 2: Upload your file</h3>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".xlsx,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group"
                >
                  <Upload size={28} className="text-text-muted group-hover:text-primary transition-colors" />
                  <span className="text-sm font-medium text-text-secondary group-hover:text-primary">Click to upload XLSX or CSV file</span>
                  <span className="text-xs text-text-muted">.xlsx or .csv files accepted</span>
                </button>
              </div>

              {/* Error */}
              {csvError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <AlertCircle size={16} className="shrink-0" /> {csvError}
                </div>
              )}

              {/* Success */}
              {importSuccess && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700">
                  <CheckCircle size={16} className="shrink-0" /> {importSuccess}
                </div>
              )}

              {/* Preview */}
              {csvData.length > 0 && !importSuccess && (
                <div>
                  <h3 className="text-sm font-bold text-text-primary mb-2">Preview ({csvData.length} resource{csvData.length !== 1 ? "s" : ""})</h3>
                    <div className="overflow-x-auto max-h-80 shadow-inner rounded-xl border border-border">
                      <table className="w-full text-left border-collapse text-[11px]">
                        <thead className="sticky top-0 z-10">
                          <tr className="bg-bg-section border-b border-border text-text-muted font-bold uppercase tracking-wider">
                            <th className="p-3 pl-5">#</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Trade</th>
                            <th className="p-3">Primary Skill</th>
                            <th className="p-3">Exp</th>
                            <th className="p-3">Rate</th>
                            <th className="p-3">Location</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50 bg-white">
                          {csvData.map((row, i) => {
                            const isRowValid = !!(row.name && row.trade && (row.primaryskill || row.primarySkill) && (row.rateamount || row.rateAmount) && (row.resumeurl || row.resumeUrl));
                            return (
                              <tr key={i} className={`hover:bg-bg-main/30 transition-colors ${!isRowValid ? 'bg-red-50/50' : ''}`}>
                                <td className="p-3 pl-5 text-text-muted font-medium">{i + 1}</td>
                                <td className="p-3">
                                  {isRowValid ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                                      <CheckCircle size={12} /> Ready
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-red-600 font-bold">
                                      <AlertCircle size={12} /> Incomplete
                                    </span>
                                  )}
                                </td>
                                <td className={`p-3 font-bold ${!row.name ? 'text-red-400 italic' : 'text-text-primary'}`}>
                                  {row.name || "Missing Name"}
                                </td>
                                <td className={`p-3 font-medium ${!row.trade ? 'text-red-400 italic' : 'text-text-secondary'}`}>
                                  {row.trade || "Missing Trade"}
                                </td>
                                <td className={`p-3 font-medium ${!(row.primaryskill || row.primarySkill) ? 'text-red-400 italic' : 'text-text-secondary'}`}>
                                  {row.primaryskill || row.primarySkill || "Missing Skill"}
                                </td>
                                <td className="p-3 text-text-muted">
                                  {row.experienceyears || row.experienceYears || "0"} yrs
                                </td>
                                <td className={`p-3 font-bold ${!(row.rateamount || row.rateAmount) ? 'text-red-400 italic' : 'text-text-primary'}`}>
                                  {row.rateamount || row.rateAmount 
                                    ? formatCurrency(parseInt(row.rateamount || row.rateAmount)) 
                                    : "Missing Rate"}
                                  <span className="text-[9px] text-text-muted ml-0.5 capitalize">/ {row.ratetype || row.rateType || "daily"}</span>
                                </td>
                                <td className="p-3 text-text-muted truncate max-w-[120px]">
                                  {row.location || "Not specified"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    {csvData.length > 20 && (
                      <div className="p-2 text-center text-xs text-text-muted border-t border-border bg-bg-section/30">
                        Showing all {csvData.length} records. Scroll to see more.
                      </div>
                    )}
                  </div>
                )}
              </div>

            {/* Footer */}
            {csvData.length > 0 && !importSuccess && (
              <div className="p-6 border-t border-border flex items-center justify-between bg-bg-section/10">
                <Button variant="secondary" onClick={() => setCsvData([])} className="h-10 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all">
                  Clear
                </Button>
                <div className="flex flex-col items-end gap-1">
                  <Button
                    onClick={handleImportSubmit}
                    disabled={bulkCreate.isPending || csvData.filter(r => !!(r.name && r.trade && (r.primaryskill || r.primarySkill) && (r.rateamount || r.rateAmount) && (r.resumeurl || r.resumeUrl))).length === 0}
                    className="h-12 px-8 gap-2 shadow-lg hover:shadow-xl transition-all"
                  >
                    {bulkCreate.isPending ? (
                      <><Loader2 size={18} className="animate-spin" /> Importing...</>
                    ) : (
                      <><Upload size={18} /> Import {csvData.filter(r => !!(r.name && r.trade && (r.primaryskill || r.primarySkill) && (r.rateamount || r.rateAmount) && (r.resumeurl || r.resumeUrl))).length} Valid Resource{csvData.filter(r => !!(r.name && r.trade && (r.primaryskill || r.primarySkill) && (r.rateamount || r.rateAmount) && (r.resumeurl || r.resumeUrl))).length !== 1 ? "s" : ""}</>
                    )}
                  </Button>
                  <p className="text-[10px] text-text-muted font-medium">
                    * Only valid rows (highlighted as Ready) will be imported.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

