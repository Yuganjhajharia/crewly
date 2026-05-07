"use client";

import { useState, useMemo } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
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
  Briefcase,
  ArrowRight
} from "lucide-react";
import { ResumeViewer } from "@/components/modals/ResumeViewer";

type ViewMode = "grid" | "list";
type SortOption = "relevance" | "rate-low" | "rate-high" | "newest";

export default function BrowsePage() {
  const pathname = usePathname();
  const basePath = pathname.startsWith("/dashboard") ? "/dashboard" : "";
  const { data: dbContractors, isLoading } = trpc.contractors.getAll.useQuery();
  const { data: tradeOptions = [] } = trpc.contractors.getDistinctTrades.useQuery();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrade, setSelectedTrade] = useState("");
  const [selectedAvailability, setSelectedAvailability] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [minRate, setMinRate] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [showFilters, setShowFilters] = useState(false);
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
          (c.primarySkill || "").toLowerCase().includes(query) ||
          (c.secondarySkills ?? c.skills ?? []).some((s) => s.toLowerCase().includes(query)) ||
          c.location.toLowerCase().includes(query)
      );
    }

    if (selectedTrade) {
      result = result.filter((c) => c.trade === selectedTrade);
    }

    if (selectedAvailability) {
      if (selectedAvailability === "available") {
        result = result.filter((c) => c.availabilityType === "immediate" || c.isAvailable);
      } else if (selectedAvailability === "assigned") {
        result = result.filter((c) => !(c.availabilityType === "immediate" || c.isAvailable));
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

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
  };

  return (
    <div className="min-h-screen flex flex-col relative pb-0 font-sans">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden bg-white border-b border-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand/30 via-transparent to-transparent" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand/20 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-bg-section border border-border text-text-secondary text-sm font-medium mb-6"
          >
            <Briefcase size={16} />
            <span>Discover Top Talent</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-6xl font-extrabold text-text-primary mb-6 tracking-tight"
          >
            Browse <span className="text-primary">Resources</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto"
          >
            {isLoading
              ? "Loading network of professionals..."
              : `Find and book from our pre-vetted network of ${filteredContractors?.length || 0} skilled professionals ready for your next project.`}
          </motion.p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Search & Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mb-10 relative z-20 max-w-4xl mx-auto"
        >
          <div className="flex flex-col sm:flex-row gap-3 bg-white p-2 rounded-2xl sm:rounded-full border border-border shadow-sm">
            <div className="relative flex-1 flex items-center">
              <Search className="absolute left-4 text-text-muted" size={20} />
              <input
                type="text"
                placeholder="Search by name, trade, skill, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 bg-transparent outline-none text-text-primary placeholder:text-text-muted font-medium"
              />
            </div>
            <div className="hidden sm:block w-px h-8 bg-border my-auto mx-2" />
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex-1 sm:flex-none h-12 px-6 rounded-full font-medium transition-all flex items-center justify-center gap-2 ${
                  showFilters || hasActiveFilters
                    ? "bg-primary text-white shadow-md"
                    : "bg-bg-section hover:bg-brand text-text-secondary"
                }`}
              >
                <SlidersHorizontal size={18} />
                <span>Filters</span>
                {hasActiveFilters ? (
                  <span className="ml-1 bg-white/30 px-2 py-0.5 rounded-full text-xs">
                    {(searchQuery ? 1 : 0) +
                      (selectedTrade ? 1 : 0) +
                      (selectedAvailability ? 1 : 0) +
                      (selectedLocation ? 1 : 0) +
                      (minRate || maxRate ? 1 : 0)}
                  </span>
                ) : null}
              </button>
              {hasActiveFilters ? (
                <button
                  onClick={clearFilters}
                  className="h-12 w-12 flex items-center justify-center shrink-0 rounded-full border border-border bg-white hover:bg-bg-section text-text-muted hover:text-text-primary transition-colors"
                  aria-label="Clear filters"
                >
                  <X size={18} />
                </button>
              ) : null}
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -20 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <Card className="p-6 mt-4 border-border shadow-sm bg-white rounded-3xl flex flex-wrap gap-5">
                  <div className="w-full sm:w-[180px] shrink-0">
                    <Select
                      label="Trade"
                      value={selectedTrade}
                      onChange={(e) => setSelectedTrade(e.target.value)}
                      options={[
                        { value: "", label: "All Trades" },
                        ...tradeOptions.map((t) => ({ value: t, label: t }))
                      ]}
                    />
                  </div>

                  <div className="w-full sm:w-[160px] shrink-0">
                    <Select
                      label="Availability"
                      value={selectedAvailability}
                      onChange={(e) => setSelectedAvailability(e.target.value)}
                      options={[
                        { value: "", label: "All Availability" },
                        { value: "available", label: "Available Now" },
                        { value: "assigned", label: "On Assignment" },
                      ]}
                    />
                  </div>

                  <div className="w-full sm:w-[180px] shrink-0">
                    <Select
                      label="Location"
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      options={[
                        { value: "", label: "All Locations" },
                        ...locationOptions.map((location) => ({
                          value: location,
                          label: location,
                        }))
                      ]}
                    />
                  </div>

                  <div className="w-full sm:w-[240px] shrink-0">
                    <label className="block text-sm font-semibold text-text-secondary mb-2">
                      Rate Range (₹)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={minRate}
                        onChange={(e) => setMinRate(e.target.value)}
                        className="h-11 w-full rounded-xl border border-border px-3 text-sm bg-bg-section hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={maxRate}
                        onChange={(e) => setMaxRate(e.target.value)}
                        className="h-11 w-full rounded-xl border border-border px-3 text-sm bg-bg-section hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                      />
                    </div>
                  </div>

                  <div className="w-full sm:w-[180px] shrink-0 sm:ml-auto">
                    <Select
                      label="Sort By"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      options={[
                        { value: "relevance", label: "Best Match" },
                        { value: "rate-low", label: "Rate: Low to High" },
                        { value: "rate-high", label: "Rate: High to Low" },
                        { value: "newest", label: "Newest Arrivals" },
                      ]}
                    />
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results Controls */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary">
            {filteredContractors.length} <span className="text-text-secondary font-medium text-base">Results</span>
          </h2>
          <div className="flex items-center gap-1.5 bg-bg-section p-1 rounded-xl border border-border">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${viewMode === "list"
                ? "bg-white text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
                }`}
            >
              <List size={18} />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid"
                ? "bg-white text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
                }`}
            >
              <Grid3X3 size={18} />
            </button>
          </div>
        </div>

        {/* Contractor List/Grid */}
        {isLoading ? (
          <div className="flex flex-col justify-center items-center py-20">
            <Loader2 size={32} className="animate-spin text-primary" />
            <span className="mt-4 font-medium text-text-secondary">Loading top-tier resources...</span>
          </div>
        ) : filteredContractors.length > 0 ? (
          viewMode === "grid" ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredContractors.map((contractor) => (
                <motion.div key={contractor.id} variants={itemVariants} className="relative group">
                  <Link
                    href={`${basePath}/contractors/${contractor.id}`}
                    className="block h-full"
                  >
                    <Card className="h-full border border-border hover:border-primary/40 hover:shadow-md transition-all duration-300 relative overflow-hidden bg-white rounded-3xl group-hover:-translate-y-1 focus-within:ring-2 ring-primary">
                      <div className="absolute -right-8 -top-8 w-32 h-32 bg-brand/20 rounded-full blur-2xl transition-transform duration-700 group-hover:scale-150" />

                      <div className="p-6 flex flex-col h-full">
                        <div className="flex items-start justify-between mb-5 z-10 relative">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-bg-section rounded-2xl flex items-center justify-center border border-border shadow-sm group-hover:scale-105 transition-transform duration-300 relative overflow-hidden shrink-0">
                              <span className="text-lg font-bold text-text-secondary group-hover:text-primary relative z-10">
                                {contractor.name
                                  .split(" ")
                                  .map((n: string) => n[0])
                                  .join("")}
                              </span>
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors line-clamp-1">
                                {contractor.name}
                              </h3>
                              <p className="text-sm font-medium text-text-secondary flex items-center gap-1.5">
                                <Briefcase size={12} /> {contractor.trade}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3 mb-5 z-10 relative">
                          <div className="flex items-center gap-2 text-sm text-text-secondary">
                            <MapPin size={16} className="text-text-muted" />
                            <span className="font-medium">{contractor.location}</span>
                          </div>

                          <div className="flex items-center gap-2 text-sm">
                            <Badge variant={(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "available" : "assigned"}>
                              {(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "Available" : "On Assignment"}
                            </Badge>
                            <span className="text-border">•</span>
                            <span className="text-text-secondary font-medium">{contractor.experienceYears} yrs exp</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-6 min-h-[50px] content-start z-10 relative">
                          {(contractor.secondarySkills ?? contractor.skills ?? []).slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 bg-bg-section border border-border rounded-lg text-xs font-semibold text-text-secondary group-hover:border-primary/20 transition-colors"
                            >
                              {skill}
                            </span>
                          ))}
                          {(contractor.secondarySkills ?? contractor.skills ?? []).length > 3 && (
                            <span className="px-3 py-1 bg-bg-section border border-border rounded-lg text-xs font-semibold text-text-muted">
                              +{(contractor.secondarySkills ?? contractor.skills ?? []).length - 3}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-4 mt-auto border-t border-border pt-5 z-10 relative">
                          <div className="flex items-end justify-between">
                            <div>
                              <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Rate</p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-xl font-extrabold text-text-primary">
                                  {formatCurrency(contractor.rateAmount || contractor.dayRate || 0)}
                                </span>
                                <span className="text-sm font-medium text-text-secondary">/{(contractor.rateType || 'daily').replace('ly', '').replace('dai', 'day')}</span>
                              </div>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-bg-section flex items-center justify-center text-text-muted group-hover:bg-primary group-hover:text-white transition-all transform group-hover:translate-x-1">
                              <ArrowRight size={18} />
                            </div>
                          </div>

                          {contractor.resumeUrl ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              className="w-full text-xs font-semibold gap-2 border border-border hover:text-primary transition-all"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setViewingResume({ url: contractor.resumeUrl!, name: contractor.name });
                              }}
                            >
                              <FileText size={14} /> View Resume
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  </Link>

                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleSelection(contractor.id);
                    }}
                    className={`absolute top-4 right-4 w-7 h-7 rounded-lg border-2 flex items-center justify-center shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary z-20 ${
                      selectedContractorIds.includes(contractor.id)
                        ? "bg-primary border-primary scale-110"
                        : "bg-white border-border hover:border-primary/50 text-transparent hover:text-primary/20"
                    }`}
                  >
                    <Check size={16} className={selectedContractorIds.includes(contractor.id) ? "text-white" : "currentColor"} />
                  </button>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="min-w-[960px] w-full text-left">
                  <thead className="bg-bg-section border-b border-border text-xs font-semibold text-text-secondary uppercase tracking-wider">
                    <tr>
                      <th className="p-4 pl-6 w-12">
                        <div className="w-5 h-5"></div>
                      </th>
                      <th className="p-4">Resource</th>
                      <th className="p-4">Trade &amp; Skills</th>
                      <th className="p-4">Location &amp; Exp</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Rate</th>
                      <th className="p-4 pr-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {filteredContractors.map((contractor) => (
                      <tr key={contractor.id} className="hover:bg-bg-main/50 transition-colors group">
                        <td className="p-4 pl-6">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              toggleSelection(contractor.id);
                            }}
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-primary ${
                              selectedContractorIds.includes(contractor.id)
                                ? "bg-primary border-primary text-white"
                                : "bg-white border-border hover:border-primary/50"
                            }`}
                          >
                            {selectedContractorIds.includes(contractor.id) && (
                              <Check size={14} />
                            )}
                          </button>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-bg-section flex items-center justify-center text-text-secondary font-bold text-sm border border-border">
                              {contractor.name.split(" ").map((n: string) => n[0]).join("")}
                            </div>
                            <div>
                              <Link href={`${basePath}/contractors/${contractor.id}`} className="font-bold text-text-primary hover:text-primary transition-colors">
                                {contractor.name}
                              </Link>
                              <div className="text-text-muted font-medium text-xs mt-0.5">ID: #{contractor.id.toString().padStart(4, '0')}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-text-primary mb-1 flex items-center gap-1.5">
                            <Briefcase size={14} className="text-text-muted" /> {contractor.trade}
                          </div>
                          <div className="text-text-muted text-xs truncate max-w-[200px]">
                            {(contractor.secondarySkills ?? contractor.skills ?? []).join(", ") || contractor.primarySkill || "-"}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-text-secondary mb-1 flex items-center gap-1.5">
                            <MapPin size={14} className="text-text-muted" /> {contractor.location}
                          </div>
                          <div className="text-text-muted text-xs">
                            {contractor.experienceYears} Years Exp.
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant={(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "available" : "assigned"}>
                            {(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "Available" : "On Assignment"}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-text-primary">
                            {formatCurrency(contractor.rateAmount || contractor.dayRate || 0)}
                          </div>
                          <div className="text-text-muted text-xs uppercase tracking-wider mt-0.5">
                            Per {(contractor.rateType || 'daily').replace('ly', '').replace('dai', 'day')}
                          </div>
                        </td>
                        <td className="p-4 pr-6">
                          <div className="flex items-center justify-end gap-2">
                            {contractor.resumeUrl ? (
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setViewingResume({ url: contractor.resumeUrl!, name: contractor.name });
                                }}
                                className="p-2 text-text-muted hover:text-primary hover:bg-bg-section rounded-lg transition-colors"
                                title="View Resume"
                              >
                                <FileText size={18} />
                              </button>
                            ) : null}
                            <Link
                              href={`${basePath}/contractors/${contractor.id}`}
                              className="px-3 py-1.5 text-text-primary bg-white border border-border hover:border-primary hover:text-primary hover:shadow-sm rounded-lg transition-all text-xs font-semibold"
                            >
                              View Profile
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-24 bg-white rounded-2xl border border-border shadow-sm"
          >
            <div className="w-20 h-20 mx-auto mb-6 bg-bg-section rounded-2xl flex items-center justify-center border border-border">
              <Search size={32} className="text-text-muted" />
            </div>
            <h3 className="text-2xl font-bold text-text-primary mb-3">
              No resources found
            </h3>
            <p className="text-text-secondary max-w-md mx-auto mb-8 font-medium">
              We couldn&apos;t find any resources matching your criteria. Try adjusting your filters or search terms to broaden your search.
            </p>
            <Button variant="secondary" onClick={clearFilters} className="rounded-full px-8 font-bold">
              Clear All Filters
            </Button>
          </motion.div>
        )}
      </div>

      {/* Floating Bottom Bar (Bulk Actions) */}
      <AnimatePresence>
        {selectedContractorIds.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-6 left-0 right-0 z-50 pointer-events-none px-4"
          >
            <div className="max-w-2xl mx-auto bg-primary/95 backdrop-blur-xl border border-primary/80 shadow-2xl rounded-full p-2 pl-6 flex items-center justify-between pointer-events-auto">
              <div className="flex items-center gap-3 text-white font-medium">
                <div className="bg-white/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {selectedContractorIds.length}
                </div>
                <span className="text-white/90">Resource{selectedContractorIds.length !== 1 ? 's' : ''} Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedContractorIds([])}
                  className="text-white/70 hover:text-white px-4 py-2 text-sm font-semibold transition-colors"
                >
                  Deselect
                </button>
                <Link
                  href={`${basePath}/book/bulk?ids=${selectedContractorIds.join(',')}`}
                  className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-white text-primary font-bold hover:bg-bg-section transition-all shadow-md"
                >
                  Book Selection <ArrowRight size={16} className="ml-2" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
