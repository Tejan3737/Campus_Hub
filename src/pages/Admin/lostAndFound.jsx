import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search } from "lucide-react";
import { LostandFound } from "../../data/lostandfound";
import { api } from "../../services/api";

export function AdminLostAndFound() {
  const [reports, setReports] = useState(
    LostandFound.map((item) => ({ ...item })),
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.getLostFoundReports().then(setReports).catch(() => {});
  }, []);

  const toggleStatus = (report) => {
    const nextStatus = report.status === "Lost" ? "Found" : "Lost";
    setReports((items) =>
      items.map((item) =>
        item.id === report.id ? { ...item, status: nextStatus } : item,
      ),
    );
    api.updateLostFoundStatus(report.id, nextStatus).catch(() => {});
  };
  const visibleReports = useMemo(
    () =>
      reports.filter((report) =>
        `${report.item} ${report.location} ${report.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [reports, query],
  );
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Safety and moderation</p>
          <h1>Lost &amp; Found Desk</h1>
          <p>
            Monitor reports and help students close the loop on missing items.
          </p>
        </div>
        <span className="admin-review-count">
          {reports.filter((report) => report.status === "Lost").length} open
          reports
        </span>
      </div>
      <section className="admin-panel admin-table-panel">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={16} />
            <input
              placeholder="Search reports..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        <div className="admin-report-list">
          {visibleReports.map((report) => (
            <article className="admin-report-row" key={report.id}>
              <div
                className={`admin-report-status ${report.status.toLowerCase()}`}
              >
                <span />
              </div>
              <div>
                <h2>{report.item}</h2>
                <p>
                  {report.category} · {report.location} · {report.date}
                </p>
              </div>
              <span
                className={`admin-status admin-status-${report.status.toLowerCase()}`}
              >
                {report.status}
              </span>
              <button
                className="admin-row-action"
                type="button"
                onClick={() => toggleStatus(report)}
              >
                <CheckCircle2 size={15} /> Mark{" "}
                {report.status === "Lost" ? "found" : "lost"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AdminLostAndFound;
