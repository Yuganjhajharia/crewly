"use client";

import { useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import { TRADES } from "@/constants";
import { formatCurrency } from "@/lib/utils";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Grid3X3,
  List,
  X,
  Loader2,
  Check,
  FileText,
} from "lucide-react";
import { ResumeViewer } from "@/components/modals/ResumeViewer";

type ViewMode = "grid" | "list";
type SortOption = "relevance" | "rate-low" | "rate-high" | "newest";

export default function BrowsePage() {
  const pathname = usePathname();
  const basePath = pathname.startsWith("/dashboard") ? "/dashboard" : "";
  const { data: dbContractors, isLoading } = trpc.contractors.getAll.useQuery();  const { data: tradeOptions = [] } = trpc.contractors.getDistinctTrades.useQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrade, setSelectedTrade] = useState("");
  const [selectedAvailability, setSelectedAvailability] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [minRate, setMinRate] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [showFilters, setShowFilters] = useState(true);
  const [selectedContractorIds, setSelectedContractorIds] = useState<number[]>([]);
  const [viewingResume, setViewingResume] = useState<{ url: string; name: string } | null>(null);

  const toggleSelection = (contractorId: number) => {
    setSelectedContractorIds((prev) =>
      prev.includes(contractorId)
        ? prev.filter((id) => id !== contractorId)
        : [...prev, contractorId]
    );
  };

  const filteredContractors = useMemo(() => {
    let result = dbContractors ? [...dbContractors] : [];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.trade.toLowerCase().includes(query) ||
          (c.primarySkill || '').toLowerCase().includes(query) ||
          (c.secondarySkills ?? c.skills ?? []).some((s) => s.toLowerCase().includes(query)) ||
          c.location.toLowerCase().includes(query)
      );
    }

    if (selectedTrade) {
      result = result.filter((c) => c.trade === selectedTrade);
    }

    if (selectedAvailability) {
      if (selectedAvailability === "available") {
        result = result.filter((c) => c.availabilityType === 'immediate' || c.isAvailable);
      } else if (selectedAvailability === "assigned") {
        result = result.filter((c) => !(c.availabilityType === 'immediate' || c.isAvailable));
      }
    }

    if (selectedLocation) {
      result = result.filter((c) => c.location === selectedLocation);
    }

    if (minRate) {
      result = result.filter((c) => (c.rateAmount || c.dayRate || 0) >= parseInt(minRate));
    }

    if (maxRate) {
      result = result.filter((c) => (c.rateAmount || c.dayRate || 0) <= parseInt(maxRate));
    }

    switch (sortBy) {
      case "rate-low":
        result.sort((a, b) => (a.rateAmount || a.dayRate || 0) - (b.rateAmount || b.dayRate || 0));
        break;
      case "rate-high":
        result.sort((a, b) => (b.rateAmount || b.dayRate || 0) - (a.rateAmount || a.dayRate || 0));
        break;
      case "newest":
        result.reverse();
        break;
    }

    return result;
  }, [dbContractors, searchQuery, selectedTrade, selectedAvailability, selectedLocation, minRate, maxRate, sortBy]);

  const locationOptions = useMemo(() => {
    const uniqueLocations = new Set((dbContractors || []).map((c) => c.location).filter(Boolean));
    return Array.from(uniqueLocations).sort((a, b) => a.localeCompare(b));
  }, [dbContractors]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTrade("");
    setSelectedAvailability("");
    setSelectedLocation("");
    setMinRate("");
    setMaxRate("");
    setSortBy("relevance");
  };

  const hasActiveFilters = searchQuery || selectedTrade || selectedAvailability || selectedLocation || minRate || maxRate;

  return (
    <div className="bg-bg-main min-h-screen flex flex-col relative pb-0">
      {/* Page Header */}
      <section className="bg-white border-b border-border/50 pt-16 pb-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5" />
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative z-10">
          <h1 className="text-4xl font-bold text-text-primary mb-3 tracking-tight">
            Browse Resources
          </h1>
          <p className="text-text-secondary text-lg">
            {isLoading ? "Loading..." : `${filteredContractors.length} professional resources available for hire`}
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Search & Filters Menu */}
        <div className="mb-8 space-y-4 relative z-20">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="text"
                placeholder="Search by name, trade, skill, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 rounded-2xl border border-border/60 bg-white/70 backdrop-blur-md text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 shadow-sm transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`h-12 px-5 py-2 rounded-2xl border transition-all flex items-center gap-2 backdrop-blur-md shadow-sm ${
                showFilters || hasActiveFilters
                  ? "bg-primary text-white border-primary shadow-primary/20"
                  : "bg-white/70 border-border/60 text-text-secondary hover:bg-bg-main"
              }`}
            >
              <SlidersHorizontal size={18} />
              <span className="hidden sm:inline font-medium text-sm">
                Filters{" "}
                {hasActiveFilters && (
                  <span className="ml-1 bg-white/30 px-1.5 py-0.5 rounded-full text-xs">
                    {(searchQuery ? 1 : 0) +
                      (selectedTrade ? 1 : 0) +
                      (selectedAvailability ? 1 : 0) +
                      (selectedLocation ? 1 : 0) +
                      (minRate || maxRate ? 1 : 0)}
                  </span>
                )}
              </span>
            </button>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="hidden sm:flex h-12 shrink-0 px-4 rounded-2xl border border-border/60 bg-white/70 hover:bg-white text-text-secondary hover:text-text-primary items-center gap-2 transition-all shadow-sm"
              >
                <X size={16} />{" "}
                <span className="text-sm font-medium">Clear</span>
              </button>
            )}
          </div>

          <div
            className={`transition-all duration-300 ease-in-out origin-top overflow-hidden ${
              showFilters
                ? "opacity-100 max-h-[800px] scale-y-100 mt-4"
                : "opacity-0 max-h-0 scale-y-0 mt-0 h-0"
            }`}
          >
            <Card className="p-5 border-border/50 shadow-sm bg-white/60 backdrop-blur-xl rounded-2xl flex flex-wrap gap-x-5 gap-y-4 items-end">
              <div className="w-full sm:w-[180px] shrink-0">
                <Select
                  label="Trade"
                  value={selectedTrade}
                  onChange={(e) => setSelectedTrade(e.target.value)}
                  options={tradeOptions.map((t) => ({ value: t, label: t }))} 
                />
              </div>

              <div className="w-full sm:w-[150px] shrink-0">
                <Select
                  label="Availability"
                  value={selectedAvailability}
                  onChange={(e) => setSelectedAvailability(e.target.value)}
                  options={[
                    { value: "available", label: "Available" },
                    { value: "assigned", label: "On Assignment" },
                  ]}
                />
              </div>

              <div className="w-full sm:w-[180px] shrink-0">
                <Select
                  label="Vendor Location"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  options={locationOptions.map((location) => ({
                    value: location,
                    label: location,
                  }))}
                />
              </div>

              <div className="w-full sm:w-[220px] shrink-0">
                <label className="block text-sm font-medium text-text-primary mb-1.5 whitespace-nowrap">
                  Rate Range (₹)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minRate}
                    onChange={(e) => setMinRate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border px-3 text-sm bg-white focus:outline-none focus:border-primary placeholder:text-text-muted"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxRate}
                    onChange={(e) => setMaxRate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border px-3 text-sm bg-white focus:outline-none focus:border-primary placeholder:text-text-muted"
                  />
                </div>
              </div>

              <div className="w-full sm:w-[180px] shrink-0 sm:ml-auto">
                <Select
                  label="Sort By"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  options={[
                    { value: "relevance", label: "Relevance" },
                    { value: "rate-low", label: "Rate (Low \u2192 High)" },
                    { value: "rate-high", label: "Rate (High \u2192 Low)" },
                    { value: "newest", label: "Newest" },
                  ]}
                />
              </div>
            </Card>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Results */}
          <div className="flex-1 w-full">
            {/* View Toggle */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-text-secondary">
                Showing {filteredContractors.length} contractors
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-lg transition-colors ${viewMode === "grid"
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:bg-bg-main"
                    }`}
                >
                  <Grid3X3 size={16} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-lg transition-colors ${viewMode === "list"
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:bg-bg-main"
                    }`}
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            {/* Contractor Cards */}
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 size={24} className="animate-spin text-primary" />
                <span className="ml-2 text-text-secondary">Loading resources...</span>
              </div>
            ) : filteredContractors.length > 0 ? (
              viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredContractors.map((contractor) => (
                    <div key={contractor.id} className="relative">
                      <Link
                        href={`${basePath}/contractors/${contractor.id}`}
                        className="block h-full group"
                      >
                        <Card hover className="h-full border border-border/50 hover:border-primary/20 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden bg-white/70 backdrop-blur-md">
<div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-10 -mt-10 transition-transform duration-500 group-hover:scale-150" />
                          <div>
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-primary/10 to-primary/5 rounded-full flex items-center justify-center border border-primary/10 shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all duration-300 relative">
<div className="absolute inset-0 rounded-full border border-white/50" />
                                  <span className="text-sm font-bold text-primary relative z-10">
                                    {contractor.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="text-base font-bold text-text-primary group-hover:text-primary transition-colors">
                                    {contractor.name}
                                  </h3>
                                  <p className="text-sm text-text-secondary">
                                    {contractor.trade}
                                  </p>
                                </div>
                              </div>
                              <Badge variant={(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "available" : "assigned"}>
                                {(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "Available" : "On Assignment"}
                              </Badge>
                            </div>

                            <div className="flex items-center gap-4 text-sm text-text-secondary mb-3">
                              <span className="flex items-center gap-1">
                                <MapPin size={14} />
                                {contractor.location}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1.5 mb-4">
                              {(contractor.secondarySkills ?? contractor.skills ?? []).slice(0, 3).map((skill) => (
                                <span
                                  key={skill}
                                  className="px-2.5 py-0.5 bg-slate-100 hover:bg-primary/5 border border-slate-200/60 rounded-full text-[11px] font-medium text-text-secondary hover:text-primary transition-colors cursor-default"
                                >
                                  {skill}
                                </span>
                              ))}
                              {(contractor.secondarySkills ?? contractor.skills ?? []).length > 3 && (
                                <span className="px-2.5 py-0.5 bg-slate-100 hover:bg-primary/5 border border-slate-200/60 rounded-full text-[11px] font-medium text-text-secondary hover:text-primary transition-colors cursor-default">
                                  +{(contractor.secondarySkills ?? contractor.skills ?? []).length - 3}
                                </span>
                              )}
                            </div>

<div className="flex flex-col gap-3 pt-3 border-t border-border">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <span className="text-lg font-black text-text-primary tracking-tight">
                                      {formatCurrency(contractor.rateAmount || contractor.dayRate || 0)}
                                    </span>
                                    <span className="text-sm text-text-secondary">/{(contractor.rateType || 'daily').replace('ly', '').replace('dai', 'day')}</span>
                                  </div>
                                  <span className="text-sm text-text-secondary">
                                    {contractor.experienceYears} yrs exp
                                  </span>
                                </div>
                                
                                {contractor.resumeUrl && (
                                  <div className="flex justify-end mt-1">
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      className="w-full text-xs font-semibold gap-1.5 bg-bg-main hover:bg-bg-section border border-border transition-colors text-text-secondary hover:text-primary"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setViewingResume({ url: contractor.resumeUrl!, name: contractor.name });
                                      }}
                                    >
                                      <FileText size={14} /> View Resume
                                    </Button>
                                  </div>
                                )}
                            </div>
                          </div>
                        </Card>
                      </Link>

                      <div
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleSelection(contractor.id);
                        }}
                        className={`absolute top-3 right-3 w-6 h-6 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all ${
                          selectedContractorIds.includes(contractor.id)
                            ? "bg-primary border-primary"
                            : "bg-white border-border hover:border-primary"
                        }`}
                      >
                        {selectedContractorIds.includes(contractor.id) && (
                          <Check size={16} className="text-white" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Card className="p-0 overflow-x-auto">
                  <table className="min-w-[860px] w-full text-sm">
                    <thead className="bg-bg-main border-b border-border">
                      <tr className="text-left text-text-secondary">
                        <th className="p-3 font-semibold w-12">Sel</th>
                        <th className="p-3 font-semibold">Resource</th>
                        <th className="p-3 font-semibold">Trade</th>
                        <th className="p-3 font-semibold">Location</th>
                        <th className="p-3 font-semibold">Skills</th>
                        <th className="p-3 font-semibold">Rate</th>
                        <th className="p-3 font-semibold">Status</th>
                        <th className="p-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContractors.map((contractor) => (
                        <tr key={contractor.id} className="border-b border-border last:border-0 hover:bg-bg-main/50">
                          <td className="p-3">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                toggleSelection(contractor.id);
                              }}
                              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                selectedContractorIds.includes(contractor.id)
                                  ? "bg-primary border-primary"
                                  : "bg-white border-border hover:border-primary"
                              }`}
                              aria-label={`Select ${contractor.name}`}
                            >
                              {selectedContractorIds.includes(contractor.id) && (
                                <Check size={14} className="text-white" />
                              )}
                            </button>
                          </td>
                          <td className="p-3 font-medium text-text-primary whitespace-nowrap">{contractor.name}</td>
                          <td className="p-3 text-text-secondary whitespace-nowrap">{contractor.trade}</td>
                          <td className="p-3 text-text-secondary whitespace-nowrap">{contractor.location}</td>
                          <td className="p-3 text-text-secondary max-w-[240px]">
                            {(contractor.secondarySkills ?? contractor.skills ?? []).slice(0, 3).join(", ") || contractor.primarySkill || "-"}
                          </td>
                          <td className="p-3 text-text-primary whitespace-nowrap">
                            {formatCurrency(contractor.rateAmount || contractor.dayRate || 0)}/{(contractor.rateType || 'daily').replace('ly', '').replace('dai', 'day')}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <Badge variant={(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "available" : "assigned"}>
                              {(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "Available" : "On Assignment"}
                            </Badge>
                          </td>
                          <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-3">
                                {contractor.resumeUrl && (
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setViewingResume({ url: contractor.resumeUrl!, name: contractor.name });
                                    }}
                                    className="text-text-secondary hover:text-primary transition-colors flex items-center justify-center p-1"
                                    title="View Resume"
                                  >
                                    <FileText size={16} />
                                  </button>
                                )}
                                <Link href={`${basePath}/contractors/${contractor.id}`} className="text-primary hover:underline font-medium">
                                  View
                                </Link>
                              </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )
            ) : (
              <Card className="text-center py-16">
                <Search size={40} className="mx-auto text-text-muted mb-4" />
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  No resources found
                </h3>
                <p className="text-text-secondary mb-4">
                  Try adjusting your filters or search terms.
                </p>
                <Button variant="secondary" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Floating Bottom Bar */}
      {selectedContractorIds.length > 0 && (
        <div className="sticky bottom-0 w-full bg-white border-t border-border shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-40 mt-auto right-0 left-0 transform translate-y-0.5">
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
            <p className="text-sm font-medium text-text-secondary">
              {selectedContractorIds.length} resource{selectedContractorIds.length !== 1 ? 's' : ''} selected
            </p>
            <Link
              href={`${basePath}/book/bulk?ids=${selectedContractorIds.join(',')}`}
              className="inline-flex items-center justify-center h-10 px-4 rounded-xl bg-primary text-white text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Book Selected ({selectedContractorIds.length})
            </Link>
          </div>
        </div>
      )}

      {/* Resume Viewer Modal */}
      <ResumeViewer
        isOpen={!!viewingResume}
        onClose={() => setViewingResume(null)}
        resumeUrl={viewingResume?.url || ""}
        contractorName={viewingResume?.name || ""}
      />
    </div>
  );
}
