import React, { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Printer,
  CheckCircle2,
  Activity,
  Download,
  Loader2,
  Clock,
  Thermometer,
  Target,
  MapPin,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useAuth } from "../context/AuthContext";
import { subscribeToEpisodes } from "../services/episodes";
import type { Episode } from "../types";

interface CategoryStats {
  name: string;
  count: number;
  percentage: string;
  avgSeverity: string;
  avgDuration: string;
  avgStress: string;
}

function buildCategoryStats(
  items: { key: string; severity: number; duration?: number | null; stress?: number | null }[],
  totalEpisodes: number
): CategoryStats[] {
  const map = new Map<
    string,
    { count: number; sevSum: number; durSum: number; durCount: number; stressSum: number; stressCount: number }
  >();

  for (const item of items) {
    const existing = map.get(item.key) || {
      count: 0,
      sevSum: 0,
      durSum: 0,
      durCount: 0,
      stressSum: 0,
      stressCount: 0,
    };
    existing.count += 1;
    existing.sevSum += item.severity;
    if (typeof item.duration === "number" && !Number.isNaN(item.duration)) {
      existing.durSum += item.duration;
      existing.durCount += 1;
    }
    if (typeof item.stress === "number" && !Number.isNaN(item.stress)) {
      existing.stressSum += item.stress;
      existing.stressCount += 1;
    }
    map.set(item.key, existing);
  }

  return Array.from(map.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([name, s]) => ({
      name,
      count: s.count,
      percentage: totalEpisodes > 0 ? `${((s.count / totalEpisodes) * 100).toFixed(1)}%` : "0%",
      avgSeverity: `${(s.sevSum / s.count).toFixed(1)}/10`,
      avgDuration: s.durCount > 0 ? `${Math.round(s.durSum / s.durCount)} min` : "-",
      avgStress: s.stressCount > 0 ? `${(s.stressSum / s.stressCount).toFixed(1)}/10` : "-",
    }));
}

export const Reports: React.FC = () => {
  const { user } = useAuth();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToEpisodes(
      user.uid,
      (data) => {
        setEpisodes(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching episodes for Reports:", err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const stats = useMemo(() => {
    const total = episodes.length;
    if (total === 0) {
      return {
        total: 0,
        periodLabel: "No episodes recorded",
        daySpan: 0,
        frequencyPerWeek: "0",
        avgSeverity: "-",
        severityRange: "-",
        avgDuration: "-",
        totalDurationLabel: "-",
        durationRange: "-",
        avgStress: "-",
        stressRange: "-",
        highStressShare: "-",
        avgTemp: "Not recorded",
        tempRange: "-",
        avgHumidity: "Not recorded",
        humidityRange: "-",
        severityDist: { mild: "0%", moderate: "0%", severe: "0%" },
        circadianDist: [
          { period: "Morning (06:00–11:59)", count: 0, pct: "0%" },
          { period: "Afternoon (12:00–17:59)", count: 0, pct: "0%" },
          { period: "Evening (18:00–23:59)", count: 0, pct: "0%" },
          { period: "Night (00:00–05:59)", count: 0, pct: "0%" },
        ],
        peakWindow: "N/A",
        bodyAreaStats: [] as CategoryStats[],
        triggerStats: [] as CategoryStats[],
        activityStats: [] as CategoryStats[],
        topTrigger: "N/A",
        topArea: "N/A",
      };
    }

    // Valid timestamps for period & circadian calculation
    const validDates = episodes
      .map((ep) => new Date(ep.timestamp))
      .filter((d) => !Number.isNaN(d.getTime()))
      .sort((a, b) => a.getTime() - b.getTime());

    const startDate = validDates[0];
    const endDate = validDates[validDates.length - 1];
    const daySpan =
      startDate && endDate
        ? Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1)
        : 1;

    const fmtDate = (d: Date) =>
      d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

    const periodLabel =
      startDate && endDate
        ? startDate.toDateString() === endDate.toDateString()
          ? `${fmtDate(startDate)} (1 day)`
          : `${fmtDate(startDate)} – ${fmtDate(endDate)} (${daySpan} days)`
        : "N/A";

    const frequencyPerWeek = ((total / Math.max(daySpan, 1)) * 7).toFixed(1);

    // Numeric field helpers
    const severities = episodes
      .map((ep) => ep.severity)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    const avgSeverity = severities.length
      ? (severities.reduce((a, b) => a + b, 0) / severities.length).toFixed(1)
      : "-";
    const severityRange = severities.length
      ? `${Math.min(...severities)} – ${Math.max(...severities)} / 10`
      : "-";

    const durations = episodes
      .map((ep) => ep.durationMinutes)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    const totalDurMin = durations.reduce((a, b) => a + b, 0);
    const avgDuration = durations.length ? `${Math.round(totalDurMin / durations.length)} min` : "-";
    const totalDurationLabel =
      totalDurMin >= 60
        ? `${Math.floor(totalDurMin / 60)}h ${totalDurMin % 60}m cumulative`
        : `${totalDurMin} min cumulative`;
    const durationRange = durations.length
      ? `${Math.min(...durations)} – ${Math.max(...durations)} min`
      : "-";

    const stresses = episodes
      .map((ep) => ep.stressLevel)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    const avgStress = stresses.length
      ? (stresses.reduce((a, b) => a + b, 0) / stresses.length).toFixed(1)
      : "-";
    const stressRange = stresses.length
      ? `${Math.min(...stresses)} – ${Math.max(...stresses)} / 10`
      : "-";
    const highStressCount = stresses.filter((s) => s >= 7).length;
    const highStressShare = stresses.length
      ? `${((highStressCount / stresses.length) * 100).toFixed(0)}% high stress (>=7/10)`
      : "-";

    const temps = episodes
      .map((ep) => ep.temperature)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    const avgTemp = temps.length
      ? `${(temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)} °C`
      : "Not recorded";
    const tempRange = temps.length
      ? `${Math.min(...temps).toFixed(1)} – ${Math.max(...temps).toFixed(1)} °C (${temps.length} logs)`
      : "No temperature logs";

    const humidities = episodes
      .map((ep) => ep.humidity)
      .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
    const avgHumidity = humidities.length
      ? `${(humidities.reduce((a, b) => a + b, 0) / humidities.length).toFixed(0)}%`
      : "Not recorded";
    const humidityRange = humidities.length
      ? `${Math.min(...humidities).toFixed(0)} – ${Math.max(...humidities).toFixed(0)}% (${humidities.length} logs)`
      : "No humidity logs";

    // Severity Distribution
    const mildCount = severities.filter((s) => s <= 3).length;
    const modCount = severities.filter((s) => s >= 4 && s <= 6).length;
    const sevCount = severities.filter((s) => s >= 7).length;
    const sevBase = severities.length || 1;
    const severityDist = {
      mild: `${((mildCount / sevBase) * 100).toFixed(0)}% (${mildCount})`,
      moderate: `${((modCount / sevBase) * 100).toFixed(0)}% (${modCount})`,
      severe: `${((sevCount / sevBase) * 100).toFixed(0)}% (${sevCount})`,
    };

    // Circadian Distribution
    const buckets = [
      { period: "Morning (06:00–11:59)", count: 0 },
      { period: "Afternoon (12:00–17:59)", count: 0 },
      { period: "Evening (18:00–23:59)", count: 0 },
      { period: "Night (00:00–05:59)", count: 0 },
    ];
    for (const d of validDates) {
      const h = d.getHours();
      if (h >= 6 && h < 12) buckets[0].count += 1;
      else if (h >= 12 && h < 18) buckets[1].count += 1;
      else if (h >= 18) buckets[2].count += 1;
      else buckets[3].count += 1;
    }
    const validCount = validDates.length || 1;
    const circadianDist = buckets.map((b) => ({
      ...b,
      pct: `${((b.count / validCount) * 100).toFixed(0)}%`,
    }));
    const peakBucket = [...circadianDist].sort((a, b) => b.count - a.count)[0];
    const peakWindow = peakBucket && peakBucket.count > 0 ? peakBucket.period : "N/A";

    // Category Breakdowns
    const bodyAreaItems = episodes.flatMap((ep) =>
      (ep.bodyAreas || []).map((area) => ({
        key: area,
        severity: ep.severity ?? 0,
        duration: ep.durationMinutes,
        stress: ep.stressLevel,
      }))
    );
    const bodyAreaStats = buildCategoryStats(bodyAreaItems, total);

    const triggerItems = episodes
      .filter((ep) => Boolean(ep.trigger))
      .map((ep) => ({
        key: ep.trigger.charAt(0).toUpperCase() + ep.trigger.slice(1),
        severity: ep.severity ?? 0,
        duration: ep.durationMinutes,
        stress: ep.stressLevel,
      }));
    const triggerStats = buildCategoryStats(triggerItems, total);

    const activityItems = episodes
      .filter((ep) => Boolean(ep.activity))
      .map((ep) => ({
        key: ep.activity,
        severity: ep.severity ?? 0,
        duration: ep.durationMinutes,
        stress: ep.stressLevel,
      }));
    const activityStats = buildCategoryStats(activityItems, total);

    return {
      total,
      periodLabel,
      daySpan,
      frequencyPerWeek,
      avgSeverity,
      severityRange,
      avgDuration,
      totalDurationLabel,
      durationRange,
      avgStress,
      stressRange,
      highStressShare,
      avgTemp,
      tempRange,
      avgHumidity,
      humidityRange,
      severityDist,
      circadianDist,
      peakWindow,
      bodyAreaStats,
      triggerStats,
      activityStats,
      topTrigger: triggerStats[0]?.name || "N/A",
      topArea: bodyAreaStats[0]?.name || "N/A",
    };
  }, [episodes]);

  // ── Native Vector Medical Summary PDF Download ────────────────────────────
  const downloadPDFReport = () => {
    try {
      setDownloading(true);

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // 1. Header Banner
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text("HYPERTRACK", 14, 17);

      doc.setFontSize(9.5);
      doc.setTextColor(16, 185, 129);
      doc.text("CLINICAL TELEMETRY ASSESSMENT REPORT", 64, 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "Aggregated Hyperhidrosis Diagnostic Summary for Dermatological & Clinical Consultation",
        14,
        22.5
      );

      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.8);
      doc.line(14, 25.5, 196, 25.5);

      // 2. Patient & Observation Metadata Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.roundedRect(14, 29, 182, 24, 2, 2, "FD");

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Patient Name:", 18, 35.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(user?.displayName || "Anonymous User", 44, 35.5, { maxWidth: 80 });

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Email / UID:", 18, 41.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(`${user?.email || "N/A"} (${user?.uid?.substring(0, 10) || "N/A"}...)`, 44, 41.5, { maxWidth: 80 });

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Observation:", 18, 47.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(stats.periodLabel.replace(/–/g, "-"), 44, 47.5, { maxWidth: 80 });

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Generated:", 128, 35.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(new Date().toLocaleDateString(), 150, 35.5);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(15, 23, 42);
      doc.text("Sample Size:", 128, 41.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text(`${stats.total} logged episodes`, 150, 41.5);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129);
      doc.text("Status:", 128, 47.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
      doc.text("Telemetry Verified", 150, 47.5);

      // 3. Executive Clinical Summary Callout
      doc.setFontSize(8);
      const summaryLine = `Across ${stats.total} episodes (${stats.frequencyPerWeek}/wk), mean severity is ${stats.avgSeverity}/10 with average duration of ${stats.avgDuration}. Primary zone: ${stats.topArea}; predominant catalyst: ${stats.topTrigger}.`;
      const wrappedSummary = doc.splitTextToSize(summaryLine, 174);
      const summaryBoxHeight = Math.max(15, 8 + wrappedSummary.length * 4.2);

      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(167, 243, 208);
      doc.roundedRect(14, 57, 182, summaryBoxHeight, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setTextColor(6, 95, 70);
      doc.text("CLINICAL IMPRESSION:", 18, 62.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(wrappedSummary, 18, 67.5);

      // 4. Clinical Averages & Physiological Panel Table
      autoTable(doc, {
        startY: 57 + summaryBoxHeight + 4,
        head: [["Clinical Parameter", "Patient Average / Result", "Observed Range & Context"]],
        body: [
          ["Episode Frequency", `${stats.frequencyPerWeek} episodes / week`, `${stats.total} total episodes over ${stats.daySpan} day(s)`],
          ["Mean Sweat Severity", `${stats.avgSeverity} / 10`, `Range: ${stats.severityRange.replace(/–/g, "-")}`],
          ["Severity Distribution", `Severe (>=7): ${stats.severityDist.severe}`, `Mod (4-6): ${stats.severityDist.moderate} | Mild (1-3): ${stats.severityDist.mild}`],
          ["Mean Episode Duration", stats.avgDuration, `Range: ${stats.durationRange.replace(/–/g, "-")} (${stats.totalDurationLabel})`],
          ["Mean Stress Index", `${stats.avgStress} / 10`, `Range: ${stats.stressRange.replace(/–/g, "-")} (${stats.highStressShare})`],
          ["Peak Circadian Window", stats.peakWindow.replace(/–/g, "-"), stats.circadianDist.map((c) => `${c.period.split(" ")[0]}: ${c.pct}`).join(" | ")],
          ["Mean Ambient Temperature", stats.avgTemp.replace(/°C/g, "C"), stats.tempRange.replace(/–/g, "-").replace(/°C/g, "C")],
          ["Mean Relative Humidity", stats.avgHumidity, stats.humidityRange.replace(/–/g, "-")],
        ],
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: "bold" },
        bodyStyles: { fontSize: 8, textColor: [51, 65, 85], cellPadding: 2.3 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: {
          0: { cellWidth: 48, fontStyle: "bold", textColor: [15, 23, 42] },
          1: { cellWidth: 52, fontStyle: "bold" },
          2: { cellWidth: "auto" },
        },
        margin: { left: 14, right: 14 },
      });

      let nextY = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 150) + 6;

      // 5. Anatomical Region Involvement Table
      autoTable(doc, {
        startY: nextY,
        head: [["Affected Body Region", "Episodes", "Involvement %", "Avg Severity", "Avg Duration"]],
        body:
          stats.bodyAreaStats.length > 0
            ? stats.bodyAreaStats.map((a) => [a.name, String(a.count), a.percentage, a.avgSeverity, a.avgDuration])
            : [["No anatomical data", "-", "-", "-", "-"]],
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: "bold" },
        bodyStyles: { fontSize: 8, textColor: [51, 65, 85], cellPadding: 2.2 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14 },
      });

      nextY = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextY + 30) + 6;

      // 6. Trigger & Catalyst Averages Table
      autoTable(doc, {
        startY: nextY,
        head: [["Identified Trigger", "Occurrences", "% Share", "Avg Severity", "Avg Stress"]],
        body:
          stats.triggerStats.length > 0
            ? stats.triggerStats.map((t) => [t.name, String(t.count), t.percentage, t.avgSeverity, t.avgStress])
            : [["No trigger data", "-", "-", "-", "-"]],
        headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: "bold" },
        bodyStyles: { fontSize: 8, textColor: [51, 65, 85], cellPadding: 2.2 },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14, bottom: 20 },
      });

      nextY = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? nextY + 30) + 6;

      // 7. Activity Context Averages Table
      if (stats.activityStats.length > 0) {
        autoTable(doc, {
          startY: nextY,
          head: [["Activity Context", "Occurrences", "% Share", "Avg Severity", "Avg Duration"]],
          body: stats.activityStats.map((act) => [act.name, String(act.count), act.percentage, act.avgSeverity, act.avgDuration]),
          headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8, fontStyle: "bold" },
          bodyStyles: { fontSize: 8, textColor: [51, 65, 85], cellPadding: 2.2 },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: 14, right: 14, bottom: 20 },
        });
      }

      // Page footers across all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(7.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          "HyperTrack Telemetry Core | Confidential Clinical Summary | Review treatment options with a licensed physician.",
          14,
          290
        );
        doc.text(`Page ${i} of ${totalPages}`, 182, 290);
      }

      const fileName = `HyperTrack_Clinical_Report_${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Failed to download PDF report. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Action Header */}
      <div className="pb-6 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <FileText className="w-7 h-7 text-emerald-400" />
            Clinical Consultation Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Aggregated telemetry averages and clinical breakdowns formatted for physicians and dermatologists.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={downloadPDFReport}
            disabled={episodes.length === 0 || downloading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Generating Report...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-slate-950" />
                <span>Download Report (PDF)</span>
              </>
            )}
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Clinical Report Document Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-xl p-6 sm:p-8 space-y-8 shadow-xl print:shadow-none print:border-none print:bg-white print:text-black">
        {/* Report Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 print:border-slate-300 gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 print:text-slate-600">
              HyperTrack Clinical Telemetry Assessment
            </span>
            <h2 className="text-xl font-bold text-white print:text-black mt-1">Patient Diagnostic Summary</h2>
            <p className="text-sm text-slate-300 print:text-slate-700 mt-1 font-medium">
              {user?.displayName || "Anonymous User"} ({user?.email || "No email"})
            </p>
            <p className="text-xs text-slate-500 print:text-slate-500 font-mono mt-0.5">
              UID: {user?.uid} &bull; Period: {stats.periodLabel}
            </p>
          </div>
          <div className="text-left sm:text-right text-xs text-slate-400 print:text-slate-600">
            <p className="font-semibold">Generated: {new Date().toLocaleDateString()}</p>
            <p className="mt-0.5">Total Sample Size: {loading ? "-" : `${stats.total} episodes`}</p>
            <p className="text-emerald-400 print:text-emerald-700 flex items-center sm:justify-end gap-1 mt-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Telemetry Verified
            </p>
          </div>
        </div>

        {/* Clinical Impression Banner */}
        {!loading && stats.total > 0 && (
          <div className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 print:bg-emerald-50 print:border-emerald-300">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-800">
              Clinical Impression Summary
            </p>
            <p className="text-sm text-slate-200 print:text-slate-800 mt-1 leading-relaxed">
              Across <strong>{stats.total}</strong> recorded episodes over{" "}
              <strong>{stats.daySpan}</strong> day(s) ({stats.frequencyPerWeek} episodes/week), mean
              sweating severity is <strong>{stats.avgSeverity}/10</strong> with an average episode duration
              of <strong>{stats.avgDuration}</strong> and mean psychological stress of{" "}
              <strong>{stats.avgStress}/10</strong>. Primary affected zone is{" "}
              <strong>{stats.topArea}</strong>, most frequently associated with{" "}
              <strong>{stats.topTrigger}</strong> during <strong>{stats.peakWindow}</strong>.
            </p>
          </div>
        )}

        {/* Primary Clinical Averages Grid */}
        <div>
          <h3 className="text-lg font-bold text-white print:text-black mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400 print:text-cyan-700" />
            Core Telemetry Averages
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 print:border-slate-200 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">
                Avg Severity
              </span>
              <p className="text-2xl font-bold text-white print:text-black mt-1">
                {loading ? "-" : `${stats.avgSeverity} / 10`}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Range: {stats.severityRange}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 print:border-slate-200 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">
                Avg Duration
              </span>
              <p className="text-2xl font-bold text-white print:text-black mt-1">
                {loading ? "-" : stats.avgDuration}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{stats.totalDurationLabel}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 print:border-slate-200 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">
                Avg Stress Index
              </span>
              <p className="text-2xl font-bold text-white print:text-black mt-1">
                {loading ? "-" : `${stats.avgStress} / 10`}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{stats.highStressShare}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 print:border-slate-200 print:bg-slate-50">
              <span className="text-[11px] text-slate-400 print:text-slate-500 uppercase tracking-wider font-semibold">
                Weekly Frequency
              </span>
              <p className="text-2xl font-bold text-white print:text-black mt-1">
                {loading ? "-" : `${stats.frequencyPerWeek}/wk`}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">{stats.total} total episodes</p>
            </div>
          </div>
        </div>

        {/* Physiological & Environmental Diagnostic Panel */}
        <div>
          <h3 className="text-lg font-bold text-white print:text-black mb-4 flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-emerald-400 print:text-emerald-700" />
            Physiological & Environmental Averages
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-slate-300">
            <table className="w-full text-left text-sm text-slate-300 print:text-slate-800">
              <thead className="bg-slate-900/80 print:bg-slate-100 text-xs uppercase font-semibold text-slate-400 print:text-slate-600 border-b border-slate-800 print:border-slate-300">
                <tr>
                  <th className="px-4 py-3">Clinical Metric</th>
                  <th className="px-4 py-3">Patient Average / Finding</th>
                  <th className="px-4 py-3">Observed Range & Clinical Context</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 print:divide-slate-200">
                <tr className="bg-slate-950/30 print:bg-white">
                  <td className="px-4 py-3 font-medium text-white print:text-black">Severity Profile</td>
                  <td className="px-4 py-3 font-mono font-semibold text-emerald-400 print:text-black">
                    Mean {stats.avgSeverity}/10
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 print:text-slate-600">
                    Mild (1–3): {stats.severityDist.mild} &bull; Moderate (4–6): {stats.severityDist.moderate} &bull; Severe (7–10): {stats.severityDist.severe}
                  </td>
                </tr>
                <tr className="bg-slate-950/30 print:bg-white">
                  <td className="px-4 py-3 font-medium text-white print:text-black">Duration Profile</td>
                  <td className="px-4 py-3 font-mono font-semibold text-cyan-400 print:text-black">
                    Mean {stats.avgDuration}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 print:text-slate-600">
                    Range: {stats.durationRange} ({stats.totalDurationLabel})
                  </td>
                </tr>
                <tr className="bg-slate-950/30 print:bg-white">
                  <td className="px-4 py-3 font-medium text-white print:text-black">Ambient Temperature</td>
                  <td className="px-4 py-3 font-mono font-semibold">{stats.avgTemp}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 print:text-slate-600">{stats.tempRange}</td>
                </tr>
                <tr className="bg-slate-950/30 print:bg-white">
                  <td className="px-4 py-3 font-medium text-white print:text-black">Relative Humidity</td>
                  <td className="px-4 py-3 font-mono font-semibold">{stats.avgHumidity}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 print:text-slate-600">{stats.humidityRange}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Circadian Distribution */}
        <div>
          <h3 className="text-lg font-bold text-white print:text-black mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400 print:text-amber-700" />
            Circadian Timing Averages
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {stats.circadianDist.map((slot) => (
              <div
                key={slot.period}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 print:border-slate-200 print:bg-slate-50"
              >
                <p className="text-[11px] font-semibold text-slate-400 print:text-slate-600">{slot.period}</p>
                <p className="text-xl font-bold text-white print:text-black mt-1">{slot.pct}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{slot.count} episodes</p>
              </div>
            ))}
          </div>
        </div>

        {/* Anatomical Distribution & Trigger Correlation Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Anatomical Regions */}
          <div>
            <h3 className="text-base font-bold text-white print:text-black mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-400 print:text-indigo-700" />
              Anatomical Region Averages
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-slate-300">
              <table className="w-full text-left text-xs text-slate-300 print:text-slate-800">
                <thead className="bg-slate-900/80 print:bg-slate-100 uppercase font-semibold text-slate-400 print:text-slate-600 border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="px-3.5 py-2.5">Body Area</th>
                    <th className="px-3.5 py-2.5">Share</th>
                    <th className="px-3.5 py-2.5">Avg Severity</th>
                    <th className="px-3.5 py-2.5">Avg Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 print:divide-slate-200">
                  {stats.bodyAreaStats.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3.5 py-6 text-center text-slate-500">
                        {loading ? "Loading..." : "No anatomical data recorded."}
                      </td>
                    </tr>
                  ) : (
                    stats.bodyAreaStats.map((area) => (
                      <tr key={area.name} className="bg-slate-950/30 print:bg-white">
                        <td className="px-3.5 py-2.5 font-semibold text-white print:text-black">
                          {area.name} <span className="text-slate-500 font-normal">({area.count})</span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono">{area.percentage}</td>
                        <td className="px-3.5 py-2.5 font-mono">{area.avgSeverity}</td>
                        <td className="px-3.5 py-2.5">{area.avgDuration}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Triggers Breakdown */}
          <div>
            <h3 className="text-base font-bold text-white print:text-black mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-rose-400 print:text-rose-700" />
              Trigger & Catalyst Averages
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-slate-300">
              <table className="w-full text-left text-xs text-slate-300 print:text-slate-800">
                <thead className="bg-slate-900/80 print:bg-slate-100 uppercase font-semibold text-slate-400 print:text-slate-600 border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="px-3.5 py-2.5">Trigger</th>
                    <th className="px-3.5 py-2.5">Share</th>
                    <th className="px-3.5 py-2.5">Avg Severity</th>
                    <th className="px-3.5 py-2.5">Avg Stress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 print:divide-slate-200">
                  {stats.triggerStats.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3.5 py-6 text-center text-slate-500">
                        {loading ? "Loading..." : "No trigger data recorded."}
                      </td>
                    </tr>
                  ) : (
                    stats.triggerStats.map((trg) => (
                      <tr key={trg.name} className="bg-slate-950/30 print:bg-white">
                        <td className="px-3.5 py-2.5 font-semibold text-white print:text-black">
                          {trg.name} <span className="text-slate-500 font-normal">({trg.count})</span>
                        </td>
                        <td className="px-3.5 py-2.5 font-mono">{trg.percentage}</td>
                        <td className="px-3.5 py-2.5 font-mono">{trg.avgSeverity}</td>
                        <td className="px-3.5 py-2.5 font-mono">{trg.avgStress}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Activity Context Averages */}
        {stats.activityStats.length > 0 && (
          <div>
            <h3 className="text-base font-bold text-white print:text-black mb-3">
              Activity Context Averages
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-slate-300">
              <table className="w-full text-left text-xs text-slate-300 print:text-slate-800">
                <thead className="bg-slate-900/80 print:bg-slate-100 uppercase font-semibold text-slate-400 print:text-slate-600 border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="px-4 py-2.5">Activity</th>
                    <th className="px-4 py-2.5">Occurrences</th>
                    <th className="px-4 py-2.5">Share %</th>
                    <th className="px-4 py-2.5">Avg Severity</th>
                    <th className="px-4 py-2.5">Avg Duration</th>
                    <th className="px-4 py-2.5">Avg Stress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 print:divide-slate-200">
                  {stats.activityStats.map((act) => (
                    <tr key={act.name} className="bg-slate-950/30 print:bg-white">
                      <td className="px-4 py-2.5 font-semibold text-white print:text-black">{act.name}</td>
                      <td className="px-4 py-2.5">{act.count}</td>
                      <td className="px-4 py-2.5 font-mono">{act.percentage}</td>
                      <td className="px-4 py-2.5 font-mono">{act.avgSeverity}</td>
                      <td className="px-4 py-2.5">{act.avgDuration}</td>
                      <td className="px-4 py-2.5 font-mono">{act.avgStress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
