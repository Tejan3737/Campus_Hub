import { useEffect, useMemo, useState } from "react";
import { Search, UserMinus, UserPlus } from "lucide-react";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonTableRows } from "../../components/Skeletons";

export function ClubMembers() {
  const [members, setMembers] = useState([]);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getMyClubs()
      .then(async (clubs) => {
        const memberGroups = await Promise.all(
          clubs.map(async (club) => {
            const rows = await api.getClubMembers(club.id);
            return rows.map((member) => ({ ...member, clubName: club.name }));
          }),
        );
        if (isMounted) setMembers(memberGroups.flat());
      })
      .catch((error) => {
        if (isMounted) setNotice(`Unable to load club members: ${error.message}`);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const visible = useMemo(
    () =>
      members.filter((member) =>
        `${member.name} ${member.email} ${member.role} ${member.clubName}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [members, query],
  );
  const pagination = usePagination(visible, 10, query);

  const toggleMember = async (target) => {
    if (!target) return;
    const nextStatus = target.status === "Pending" ? "Active" : "Removed";
    try {
      await api.updateClubMemberStatus(target.clubId, target.id, nextStatus);
      setMembers((items) =>
        items.map((member) =>
          member.id === target.id ? { ...member, status: nextStatus } : member,
        ),
      );
      setNotice("");
    } catch (error) {
      setNotice(`Unable to update member status: ${error.message}`);
    }
  };

  return (
    <div className="club-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Community management</p>
          <h1>Manage members</h1>
          <p>
            Review membership, assign responsibilities, and keep your community
            welcoming.
          </p>
        </div>
        <button className="black-action" type="button">
          <UserPlus size={16} /> Invite member
        </button>
      </div>
      {notice && <p className="page-notice" role="alert">{notice}</p>}
      <section className="admin-panel admin-table-panel">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={16} />
            <input
              placeholder="Search members..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span className="admin-review-count">
            {members.filter((member) => member.status === "Pending").length}{" "}
            pending requests
          </span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table" aria-busy={isLoading}>
            <thead>
              <tr>
                <th>Member</th>
                <th>Club</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <SkeletonTableRows columns={5} count={6} />
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan="5">No members found.</td>
                </tr>
              ) : (
                pagination.pageItems.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="admin-person">
                        <span>
                          {member.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </span>
                        <div>
                          <b>{member.name}</b>
                          <small>{member.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{member.clubName}</td>
                    <td>{member.role}</td>
                    <td>
                      <span
                        className={`admin-status admin-status-${member.status.toLowerCase()}`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="admin-row-action"
                        type="button"
                        onClick={() => toggleMember(member)}
                      >
                        <UserMinus size={15} />{" "}
                        {member.status === "Pending" ? "Approve" : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!isLoading && (
          <Pagination
            {...pagination}
            onPageChange={pagination.setPage}
            totalItems={visible.length}
          />
        )}
      </section>
    </div>
  );
}

export default ClubMembers;
