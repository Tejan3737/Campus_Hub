import { useEffect, useState } from "react";
import { Check, Plus, Trash2, Users, X } from "lucide-react";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

const EMPTY_CLUB_FORM = {
  name: "",
  category: "General",
  leadUserId: "",
  email: "",
  location: "",
  tagline: "",
  description: "",
};

export function AdminClubs() {
  const [clubs, setClubs] = useState([]);
  const [clubLeads, setClubLeads] = useState([]);
  const [notice, setNotice] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [leadsLoaded, setLeadsLoaded] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [clubForm, setClubForm] = useState(EMPTY_CLUB_FORM);
  const [isCreating, setIsCreating] = useState(false);
  const [processingClubId, setProcessingClubId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    api
      .getClubs()
      .then((rows) => {
        if (isMounted) setClubs(rows);
      })
      .catch((error) => {
        if (isMounted) {
          setNotice({
            type: "error",
            message: `Unable to load clubs: ${error.message}`,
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

  const openCreateForm = async () => {
    setShowCreateForm(true);
    setNotice(null);
    if (leadsLoaded || isLoadingLeads) return;

    setIsLoadingLeads(true);
    try {
      const rows = await api.getClubLeads();
      setClubLeads(rows);
      setLeadsLoaded(true);
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to load club leads: ${error.message}`,
      });
    } finally {
      setIsLoadingLeads(false);
    }
  };

  const updateForm = (event) => {
    const { name, value } = event.target;
    setClubForm((current) => ({ ...current, [name]: value }));
  };

  const createClub = async (event) => {
    event.preventDefault();
    setIsCreating(true);
    setNotice(null);
    try {
      const createdClub = await api.createClub({
        ...clubForm,
        leadUserId: Number(clubForm.leadUserId),
      });
      setClubs((items) => [...items, createdClub]);
      setClubForm(EMPTY_CLUB_FORM);
      setShowCreateForm(false);
      setNotice({
        type: "success",
        message: `${createdClub.name} was created and is now active.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to create club: ${error.message}`,
      });
    } finally {
      setIsCreating(false);
    }
  };

  const approve = async (club) => {
    setProcessingClubId(club.id);
    setNotice(null);
    try {
      await api.approveClub(club.id);
      setClubs((items) =>
        items.map((item) =>
          item.id === club.id ? { ...item, status: "Active" } : item,
        ),
      );
      setNotice({
        type: "success",
        message: `${club.name} was approved.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to approve club: ${error.message}`,
      });
    } finally {
      setProcessingClubId(null);
    }
  };

  const removeClub = async (club) => {
    const confirmed = window.confirm(
      `Remove ${club.name}? Its memberships will be deleted, and its events will remain without a club.`,
    );
    if (!confirmed) return;

    setProcessingClubId(club.id);
    setNotice(null);
    try {
      await api.deleteClub(club.id);
      setClubs((items) => items.filter((item) => item.id !== club.id));
      setNotice({
        type: "success",
        message: `${club.name} was removed.`,
      });
    } catch (error) {
      setNotice({
        type: "error",
        message: `Unable to remove club: ${error.message}`,
      });
    } finally {
      setProcessingClubId(null);
    }
  };

  const pagination = usePagination(clubs, 9);

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Community management</p>
          <h1>Clubs</h1>
          <p>Keep student communities healthy, active, and well supported.</p>
        </div>
        <button
          className="black-action"
          type="button"
          onClick={openCreateForm}
          disabled={isCreating}
        >
          <Plus size={16} /> Add club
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

      {showCreateForm && (
        <form className="admin-panel admin-club-create-form" onSubmit={createClub}>
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">New community</p>
              <h2>Create a club</h2>
            </div>
            <button
              className="admin-icon-action"
              type="button"
              aria-label="Close create club form"
              onClick={() => setShowCreateForm(false)}
              disabled={isCreating}
            >
              <X size={18} />
            </button>
          </div>
          <div className="profile-form-grid admin-club-form-grid">
            <label>
              Club name
              <input
                name="name"
                value={clubForm.name}
                onChange={updateForm}
                maxLength={120}
                required
              />
            </label>
            <label>
              Category
              <input
                name="category"
                value={clubForm.category}
                onChange={updateForm}
                maxLength={64}
                required
              />
            </label>
            <label>
              Club lead
              <select
                name="leadUserId"
                value={clubForm.leadUserId}
                onChange={updateForm}
                required
                disabled={isLoadingLeads || clubLeads.length === 0}
              >
                <option value="">
                  {isLoadingLeads ? "Loading club leads..." : "Select a club lead"}
                </option>
                {clubLeads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.name} ({lead.email})
                  </option>
                ))}
              </select>
              {leadsLoaded && clubLeads.length === 0 && (
                <small>No active club lead accounts are available.</small>
              )}
            </label>
            <label>
              Contact email
              <input
                name="email"
                type="email"
                value={clubForm.email}
                onChange={updateForm}
                maxLength={160}
                placeholder="Defaults to the lead's email"
              />
            </label>
            <label>
              Location
              <input
                name="location"
                value={clubForm.location}
                onChange={updateForm}
                maxLength={160}
              />
            </label>
            <label>
              Tagline
              <input
                name="tagline"
                value={clubForm.tagline}
                onChange={updateForm}
                maxLength={200}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                rows="3"
                value={clubForm.description}
                onChange={updateForm}
              />
            </label>
          </div>
          <div className="admin-club-form-actions">
            <button
              className="admin-row-action"
              type="button"
              onClick={() => setShowCreateForm(false)}
              disabled={isCreating}
            >
              Cancel
            </button>
            <button
              className="black-action"
              type="submit"
              disabled={isCreating || isLoadingLeads || clubLeads.length === 0}
            >
              {isCreating ? "Creating..." : "Create club"}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <SkeletonGrid count={6} className="admin-club-grid" itemClassName="skeleton-admin-card" />
      ) : clubs.length === 0 ? (
          <p className="reg-empty">No clubs have been added yet.</p>
      ) : (
        <div className="admin-club-grid">
          {pagination.pageItems.map((club) => (
            <article className="admin-club-card" key={club.id}>
              <div className="admin-club-card-top">
                <div className="admin-club-mark">{club.name.slice(0, 1)}</div>
                <button
                  className="admin-icon-action admin-club-delete"
                  type="button"
                  aria-label={`Remove ${club.name}`}
                  title="Remove club"
                  onClick={() => removeClub(club)}
                  disabled={processingClubId === club.id}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <span
                className={`admin-status admin-status-${club.status.toLowerCase()}`}
              >
                {club.status}
              </span>
              <h2>{club.name}</h2>
              <p>{club.category}</p>
              <div className="admin-club-meta">
                <span>
                  <Users size={15} /> {club.members} members
                </span>
                <span>Lead: {club.lead}</span>
              </div>
              {club.status === "Pending" && (
                <button
                  className="admin-approve-button"
                  type="button"
                  onClick={() => approve(club)}
                  disabled={processingClubId === club.id}
                >
                  <Check size={15} />{" "}
                  {processingClubId === club.id ? "Approving..." : "Approve club"}
                </button>
              )}
            </article>
          ))
          }
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={clubs.length}
        />
      )}
    </div>
  );
}

export default AdminClubs;
