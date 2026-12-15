import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, MapPin, Search } from "lucide-react";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

const approvalLabels = {
  Pending: "Waiting for approval",
  Approved: "Approved",
  Rejected: "Disapproved",
};

export function AdminEvents() {
  const [allEvents, setAllEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [processingEventId, setProcessingEventId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getEvents()
      .then((rows) => {
        if (isMounted) setAllEvents(rows);
      })
      .catch((error) => {
        if (isMounted) {
          setNotice({
            type: "error",
            message: `Unable to load events: ${error.message}`,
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

  const events = useMemo(
    () =>
      allEvents.filter((event) =>
        `${event.title} ${event.organizer} ${event.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [allEvents, query],
  );
  const pagination = usePagination(events, 6, query);

  const updateApprovalStatus = async (event, approvalStatus) => {
    setProcessingEventId(event.id);
    setNotice(null);
    try {
      const updated = await api.setEventApprovalStatus(event.id, approvalStatus);
      setAllEvents((items) =>
        items.map((item) =>
          item.id === event.id
            ? { ...item, approvalStatus: updated.approvalStatus }
            : item,
        ),
      );
      setNotice({
        type: "success",
        message: `${event.title} marked ${approvalLabels[approvalStatus].toLowerCase()}.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to update event approval: ${error.message}`,
      });
    } finally {
      setProcessingEventId(null);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Programme calendar</p>
          <h1>Events</h1>
          <p>Review campus events and keep the student calendar up to date.</p>
        </div>
        <button className="black-action" type="button">
          Create event
        </button>
      </div>
      {notice && (
        <p
          className={`page-notice${notice.type === "error" ? " page-notice-error" : ""}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          {notice.message}
        </p>
      )}
      <div className="admin-event-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            placeholder="Search events or organizers..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span>{events.length} events listed</span>
      </div>
      {isLoading ? (
        <SkeletonGrid count={6} className="admin-event-grid" itemClassName="admin-event-card" />
      ) : events.length === 0 ? (
          <p className="reg-empty">No events have been added yet.</p>
      ) : (
        <div className="admin-event-grid">
          {pagination.pageItems.map((event) => {
          const isApproved = event.approvalStatus === "Approved";
          const isRejected = event.approvalStatus === "Rejected";
          const isProcessing = processingEventId === event.id;
          return (
            <article className="admin-event-card" key={event.id}>
              <ImageWithFallback
                src={event.image}
                alt={event.title}
                fallbackType="event"
              />
              <div className="admin-event-card-body">
                <div className="admin-event-card-head">
                  <span className="admin-category-tag">{event.category}</span>
                  <span
                    className={`admin-status ${
                      isApproved
                        ? "admin-status-active"
                        : isRejected
                          ? "admin-status-rejected"
                          : "admin-status-pending"
                    }`}
                  >
                    {approvalLabels[event.approvalStatus] || event.approvalStatus}
                  </span>
                </div>
                <h2>{event.title}</h2>
                <p>{event.organizer}{event.clubName ? ` · ${event.clubName}` : ""}</p>
                <div className="admin-event-details">
                  <span>
                    <CalendarDays size={15} /> {event.date}
                  </span>
                  <span>
                    <Clock size={15} /> {event.time}
                  </span>
                  <span>
                    <MapPin size={15} /> {event.location}
                  </span>
                </div>
                <div className="admin-event-approval-actions">
                  <button
                    className="admin-approve-button"
                    type="button"
                    onClick={() => updateApprovalStatus(event, "Approved")}
                    disabled={isProcessing || isApproved}
                  >
                    {isApproved ? "Approved" : "Approve event"}
                  </button>
                  <button
                    className="admin-approve-button admin-disapprove-button"
                    type="button"
                    onClick={() => updateApprovalStatus(event, "Rejected")}
                    disabled={isProcessing || isRejected}
                  >
                    {isRejected ? "Disapproved" : "Disapprove event"}
                  </button>
                </div>
              </div>
            </article>
          );
          })}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={events.length}
        />
      )}
    </div>
  );
}

export default AdminEvents;
