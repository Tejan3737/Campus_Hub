import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Search, Trash2 } from "lucide-react";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonRows } from "../../components/Skeletons";

export function AdminLostAndFound() {
  const [reports, setReports] = useState([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingReportId, setProcessingReportId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getLostFoundReports()
      .then((rows) => {
        if (isMounted) setReports(rows);
      })
      .catch((error) => {
        if (isMounted) {
          setNotice({
            type: "error",
            message: `Unable to load reports: ${error.message}`,
          });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleStatus = async (report) => {
    const nextStatus = report.status === "Lost" ? "Found" : "Lost";
    setProcessingReportId(report.id);
    setNotice(null);
    try {
      await api.updateLostFoundStatus(report.id, nextStatus);
      setReports((items) =>
        items.map((item) =>
          item.id === report.id ? { ...item, status: nextStatus } : item,
        ),
      );
      setNotice({
        type: "success",
        message: `${report.item} marked ${nextStatus.toLowerCase()}.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to update report: ${error.message}`,
      });
    } finally {
      setProcessingReportId(null);
    }
  };

  const deleteReport = async (report) => {
    const confirmed = window.confirm(
      `Permanently delete the ${report.status.toLowerCase()} report for "${report.item}" from the database?`,
    );
    if (!confirmed) return;

    setProcessingReportId(report.id);
    setNotice(null);
    try {
      await api.deleteLostFoundReport(report.id);
      setReports((items) => items.filter((item) => item.id !== report.id));
      setNotice({
        type: "success",
        message: `${report.item} was deleted from the database.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to delete report: ${error.message}`,
      });
    } finally {
      setProcessingReportId(null);
    }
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
  const pagination = usePagination(visibleReports, 10, query);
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
      {notice && (
        <p
          className={`page-notice${notice.type === "error" ? " page-notice-error" : ""}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.message}
        </p>
      )}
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
        {isLoading ? (
          <SkeletonRows count={6} className="admin-report-list" />
        ) : visibleReports.length === 0 ? (
            <p className="reg-empty">No reports found.</p>
        ) : (
          <div className="admin-report-list">
            {pagination.pageItems.map((report) => (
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
              <div className="admin-report-actions">
                <button
                  className="admin-row-action"
                  type="button"
                  onClick={() => toggleStatus(report)}
                  disabled={processingReportId === report.id}
                >
                  <CheckCircle2 size={15} /> Mark{" "}
                  {report.status === "Lost" ? "found" : "lost"}
                </button>
                <button
                  className="admin-row-action admin-report-delete"
                  type="button"
                  onClick={() => deleteReport(report)}
                  disabled={processingReportId === report.id}
                  aria-label={`Delete ${report.item} from the database`}
                >
                  <Trash2 size={15} /> Delete
                </button>
              </div>
            </article>
            ))}
          </div>
        )}
        {!isLoading && (
          <Pagination
            {...pagination}
            onPageChange={pagination.setPage}
            totalItems={visibleReports.length}
          />
        )}
      </section>
    </div>
  );
}

export default AdminLostAndFound;
