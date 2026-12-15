import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { LostAndFoundCard } from "../../components/Card";
import { LostAndFoundModal } from "../../components/modal";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

export function LostAndFound() {
  const [reports, setReports] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeStatus, setActiveStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getLostFoundReports()
      .then((rows) => {
        if (isMounted) setReports(rows);
      })
      .catch((error) => {
        if (isMounted) setNotice(`Unable to load reports: ${error.message}`);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(reports.map((report) => report.category))],
    [reports],
  );
  const reportCategories = useMemo(
    () => {
      const availableCategories = categories.filter(
        (category) => category !== "All",
      );
      return availableCategories.length > 0
        ? availableCategories
        : ["Accessories", "Electronics", "Documents", "Other"];
    },
    [categories],
  );

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reports.filter((report) => {
      const matchesCategory =
        activeCategory === "All" || report.category === activeCategory;
      const matchesStatus =
        activeStatus === "All" || report.status === activeStatus;
      const matchesSearch =
        !query ||
        report.item.toLowerCase().includes(query) ||
        report.location.toLowerCase().includes(query);
      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [reports, activeCategory, activeStatus, search]);
  const pagination = usePagination(
    filteredReports,
    8,
    `${activeCategory}|${activeStatus}|${search}`,
  );

  const handleAddReport = async (newReport) => {
    setIsSubmitting(true);
    try {
      const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
      const created = await api.createLostFoundReport({
        ...newReport,
        reporterEmail: savedUser.email || "",
      });
      setReports((prev) => [created, ...prev]);
      setIsModalOpen(false);
      setNotice("Your report has been added successfully.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="lost-and-found-page">
      <div className="laf-page-head">
        <h1>Lost &amp; Found</h1>
        <p className="reg-subtitle">
          Browse what has been reported, or add a new report.
        </p>
      </div>

      <div className="reg-toolbar">
        <div className="reg-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search items or locations…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="reg-filter-bar">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`reg-filter${activeCategory === category ? " is-active" : ""}`}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="reg-filter-bar">
          {["All", "Lost", "Found"].map((status) => (
            <button
              key={status}
              type="button"
              className={`reg-filter${activeStatus === status ? " is-active" : ""}`}
              aria-pressed={activeStatus === status}
              onClick={() => setActiveStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={6} className="laf-grid" itemClassName="lost-and-found-card" />
      ) : filteredReports.length === 0 ? (
        <div className="reg-empty">
          {reports.length === 0
            ? "No reports yet. Report a missing item to get started."
            : "No reports found. Try a different search or filter."}
        </div>
      ) : (
        <div className="laf-grid">
          {pagination.pageItems.map((report) => (
            <LostAndFoundCard
              key={report.id}
              item={report.item}
              category={report.category}
              location={report.location}
              date={report.date}
              status={report.status}
              imageUrl={report.image}
              description={report.description}
            />
          ))}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={filteredReports.length}
        />
      )}
      {notice && <p className="page-notice" role="status">{notice}</p>}

      <button
        type="button"
        className="buy-fab"
        onClick={() => setIsModalOpen(true)}
        aria-label="Report a missing item"
      >
        +
      </button>
      <LostAndFoundModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddItem={handleAddReport}
        categories={reportCategories}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default LostAndFound;
