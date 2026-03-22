"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import {
  Plus, Search, Edit, Loader2, ToggleLeft, ToggleRight,
  Users, Filter, SlidersHorizontal, MapPin, Briefcase,
  IndianRupee, Star, Download, Archive, ShieldCheck, UserCheck, LayoutGrid, List,
  Clock, Globe, Calendar, Upload, FileSpreadsheet, AlertCircle, CheckCircle, X
} from "lucide-react";
import { useState, useMemo, useRef } from "react";
import { trpc } from "@/lib/trpc/client";

const RATE_LABELS: Record<string, string> = {
  hourly: "/ hr",
  daily: "/ day",
  monthly: "/ mo",
};

export default function BenchPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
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

  const CSV_HEADERS = ["name","trade","primarySkill","secondarySkills","experienceYears","relevantExperience","location","locationPreference","specificLocations","rateType","rateAmount","availabilityType","availableFrom","bio"];

  const handleDownloadTemplate = () => {
    const csvContent = CSV_HEADERS.join(",") + "\n" +
      '"John Smith","Full Stack Developer","React","Node.js, TypeScript","8","5","London","onsite","London, Manchester","daily","450","immediate","","Experienced full stack developer"';
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "crewly_import_template.csv";
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCSV = (text: string): Record<string, string>[] => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
    return lines.slice(1).map((line) => {
      const values: string[] = [];
      let current = "";
      let inQuotes = false;
      for (const ch of line) {
        if (ch === '"') { inQuotes = !inQuotes; }
        else if (ch === "," && !inQuotes) { values.push(current.trim()); current = ""; }
        else { current += ch; }
      }
      values.push(current.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => { row[h] = values[i] || ""; });
      return row;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvError("");
    setImportSuccess("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".csv")) {
      setCsvError("Please upload a .csv file");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const rows = parseCSV(text);
      if (rows.length === 0) {
        setCsvError("No valid data rows found in CSV");
        return;
      }
      // Validate required fields
      const missing = rows.findIndex((r) => !r.name || !r.trade || !r.primarySkill || !r.rateAmount);
      if (missing !== -1) {
        setCsvError(`Row ${missing + 2}: Missing required field (name, trade, primarySkill, or rateAmount)`);
        return;
      }
      setCsvData(rows);
    };
    reader.readAsText(file);
    // Reset input so the same file can be re-uploaded
    e.target.value = "";
  };

  const handleImportSubmit = () => {
    if (csvData.length === 0) return;
    setCsvError("");
    const parsed = csvData.map((row) => ({
      name: row.name,
      trade: row.trade,
      primarySkill: row.primarySkill,
      secondarySkills: row.secondarySkills ? row.secondarySkills.split(",").map((s) => s.trim()).filter(Boolean) : [],
      experienceYears: parseInt(row.experienceYears) || 0,
      relevantExperience: row.relevantExperience ? parseInt(row.relevantExperience) : undefined,
      location: row.location || "Not specified",
      locationPreference: (["offshore", "onsite", "open"].includes(row.locationPreference) ? row.locationPreference : "open") as "offshore" | "onsite" | "open",
      specificLocations: row.specificLocations ? row.specificLocations.split(",").map((s) => s.trim()).filter(Boolean) : [],
      rateType: (["hourly", "daily", "monthly"].includes(row.rateType) ? row.rateType : "daily") as "hourly" | "daily" | "monthly",
      rateAmount: parseInt(row.rateAmount) || 1,
      availabilityType: (row.availabilityType === "scheduled" ? "scheduled" : "immediate") as "immediate" | "scheduled",
      availableFrom: row.availableFrom || undefined,
      bio: row.bio || undefined,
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
      return matchesSearch && matchesStatus;
    });
  }, [contractors, search, statusFilter]);

  const getAvailableCount = () => contractors.filter(c => c.availabilityType === "immediate" || c.isAvailable).length;
  const getAssignedCount = () => contractors.filter(c => !(c.availabilityType === "immediate" || c.isAvailable)).length;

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

    const headers = ["Name", "Trade", "Primary Skill", "Secondary Skills", "Total Experience", "Relevant Experience", "Rate Type", "Rate Amount", "Base Location", "Location Preference", "Availability", "Available From", "Bio"];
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
      c.locationPreference || "open",
      c.availabilityType || (c.isAvailable ? "immediate" : "scheduled"),
      c.availableFrom ? new Date(c.availableFrom).toISOString().split('T')[0] : "",
      `"${(c.bio || '').replace(/"/g, '""')}"`,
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
            <Upload size={18} /> Import CSV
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

        <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0 hide-scrollbar">
          <div className="flex p-1 bg-bg-section rounded-xl border border-border shrink-0">
            {[
              { id: "all", label: `All (${contractors.length})` },
              { id: "available", label: `Available (${getAvailableCount()})` },
              { id: "assigned", label: `Assigned (${getAssignedCount()})` }
            ].map((status) => (
              <button
                key={status.id}
                onClick={() => setStatusFilter(status.id)}
                className={`px-4 py-2 text-sm font-bold rounded-lg capitalize transition-all duration-300 ${statusFilter === status.id
                  ? "bg-white text-primary shadow-sm border border-border/50"
                  : "text-text-secondary hover:text-text-primary hover:bg-black/5"
                  }`}
              >
                {status.label}
              </button>
            ))}
          </div>

          <div className="h-8 w-px bg-border hidden sm:block mx-1"></div>

          <div className="flex p-1 bg-bg-section rounded-xl border border-border shrink-0 hidden sm:flex">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-white text-primary shadow-sm border border-border/50" : "text-text-secondary hover:bg-black/5"}`}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-primary shadow-sm border border-border/50" : "text-text-secondary hover:bg-black/5"}`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </Card>

      {/* Empty State */}
      {filtered.length === 0 && (
        <Card className="flex flex-col items-center justify-center p-16 text-center border-dashed border-2 bg-transparent shadow-none">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6 relative">
            <Users size={40} className="text-primary" />
            <div className="absolute top-0 right-0 w-8 h-8 bg-white rounded-full flex items-center justify-center border border-border shadow-sm">
              <Search size={14} className="text-text-muted" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-text-primary mb-2">
            {contractors.length === 0 ? "Your bench is empty" : "No matches found"}
          </h3>
          <p className="text-text-secondary max-w-md mb-8 text-lg">
            {contractors.length === 0
              ? "Start building your agency's roster by onboarding your first contractor."
              : `We couldn't find any contractors matching "${search}". Try adjusting your filters.`}
          </p>
          {contractors.length === 0 ? (
            <Link href="/dashboard/add-contractor">
              <Button className="h-12 px-8 text-base shadow-md">Onboard Your First Resource</Button>
            </Link>
          ) : (
            <Button variant="secondary" onClick={() => { setSearch(""); setStatusFilter("all"); }} className="h-12 px-8">
              Clear Filters
            </Button>
          )}
        </Card>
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
                      <span className="capitalize">{contractor.locationPreference === "open" ? "Open for anything" : contractor.locationPreference || "Open"}</span>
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
                  <th className="p-4 pl-6 rounded-tl-xl whitespace-nowrap">Resource</th>
                  <th className="p-4 whitespace-nowrap">Primary Skill</th>
                  <th className="p-4 whitespace-nowrap">Experience</th>
                  <th className="p-4 whitespace-nowrap">Rate</th>
                  <th className="p-4 whitespace-nowrap">Location</th>
                  <th className="p-4 whitespace-nowrap">Mode</th>
                  <th className="p-4 whitespace-nowrap">Status</th>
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
                          {contractor.primarySkill || contractor.trade}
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
                        <span className="text-xs font-medium capitalize text-text-secondary">
                          {contractor.locationPreference === "open" ? "Open" : contractor.locationPreference || "Open"}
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
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowImportModal(false)}>
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white shadow-2xl rounded-2xl" onClick={(e: React.MouseEvent) => e.stopPropagation()}>
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
                    <FileSpreadsheet size={22} className="text-primary" /> Import Contractors via CSV
                  </h2>
                  <p className="text-sm text-text-secondary mt-1">Upload a CSV file to bulk-add resources to your bench.</p>
                </div>
                <button onClick={() => setShowImportModal(false)} className="p-2 hover:bg-bg-section rounded-xl transition-colors">
                  <X size={20} className="text-text-muted" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Step 1: Download Template */}
              <div className="p-4 bg-blue-50/50 border border-blue-200 rounded-xl">
                <h3 className="text-sm font-bold text-blue-900 mb-1">Step 1: Download the CSV template</h3>
                <p className="text-xs text-blue-700 mb-3">Use our template to format your data correctly. Required columns: name, trade, primarySkill, rateAmount.</p>
                <Button variant="secondary" className="gap-2 h-9 text-xs font-bold border-blue-300 text-blue-700 hover:bg-blue-100" onClick={handleDownloadTemplate}>
                  <Download size={14} /> Download Template
                </Button>
              </div>

              {/* Step 2: Upload */}
              <div>
                <h3 className="text-sm font-bold text-text-primary mb-2">Step 2: Upload your CSV</h3>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all cursor-pointer group"
                >
                  <Upload size={28} className="text-text-muted group-hover:text-primary transition-colors" />
                  <span className="text-sm font-medium text-text-secondary group-hover:text-primary">Click to upload CSV file</span>
                  <span className="text-xs text-text-muted">.csv files only</span>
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
                  <div className="border border-border rounded-xl overflow-hidden">
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-bg-section/50 border-b border-border text-text-secondary font-bold uppercase tracking-wider">
                            <th className="p-2.5 pl-4">#</th>
                            <th className="p-2.5">Name</th>
                            <th className="p-2.5">Trade</th>
                            <th className="p-2.5">Primary Skill</th>
                            <th className="p-2.5">Exp</th>
                            <th className="p-2.5">Rate</th>
                            <th className="p-2.5">Location</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {csvData.slice(0, 20).map((row, i) => (
                            <tr key={i} className="hover:bg-bg-main/50">
                              <td className="p-2.5 pl-4 text-text-muted">{i + 1}</td>
                              <td className="p-2.5 font-medium text-text-primary">{row.name}</td>
                              <td className="p-2.5 text-text-secondary">{row.trade}</td>
                              <td className="p-2.5 text-text-secondary">{row.primarySkill}</td>
                              <td className="p-2.5 text-text-secondary">{row.experienceYears || "-"} yrs</td>
                              <td className="p-2.5 text-text-secondary">{row.rateAmount} / {row.rateType || "daily"}</td>
                              <td className="p-2.5 text-text-secondary">{row.location || "-"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {csvData.length > 20 && (
                      <div className="p-2 text-center text-xs text-text-muted border-t border-border bg-bg-section/30">
                        ...and {csvData.length - 20} more
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {csvData.length > 0 && !importSuccess && (
              <div className="p-6 border-t border-border flex items-center justify-between">
                <Button variant="secondary" onClick={() => setCsvData([])} className="h-10">
                  Clear
                </Button>
                <Button
                  onClick={handleImportSubmit}
                  disabled={bulkCreate.isPending}
                  className="h-10 px-6 gap-2 shadow-md"
                >
                  {bulkCreate.isPending ? (
                    <><Loader2 size={16} className="animate-spin" /> Importing...</>
                  ) : (
                    <><Upload size={16} /> Import {csvData.length} Contractor{csvData.length !== 1 ? "s" : ""}</>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

