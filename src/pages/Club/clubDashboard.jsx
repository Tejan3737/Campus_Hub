import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { api } from "../../services/api";
import { SkeletonRows } from "../../components/Skeletons";

const approvalLabels = {
  Pending: "Waiting for approval",
  Approved: "Approved",
  Rejected: "Disapproved",
};

export function ClubDashboard() {
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [notice, setNotice] = useState("");
  const [membersNotice, setMembersNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMembers, setIsLoadingMembers] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getEvents()
      .then((rows) => {
        if (isMounted) setEvents(rows);
      })
      .catch((error) => {
        if (isMounted) setNotice(`Unable to load club events: ${error.message}`);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadMembers = async () => {
      try {
        const clubs = await api.getMyClubs();
        const memberGroups = await Promise.all(
          clubs.map(async (club) => {
            const clubMembers = await api.getClubMembers(club.id);
            return clubMembers
              .filter((member) => member.status !== "Removed")
              .map((member) => ({ ...member, clubName: club.name }));
          }),
        );
        if (isMounted) setMembers(memberGroups.flat());
      } catch (error) {
        if (isMounted) {
          setMembersNotice(`Unable to load club members: ${error.message}`);
        }
      } finally {
        if (isMounted) setIsLoadingMembers(false);
      }
    };

    loadMembers();
    return () => {
      isMounted = false;
    };
  }, []);

  const upcomingEvents = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3),
    [events],
  );

  return (
    <div className="club-page">
      {notice && <p className="page-notice page-notice-error" role="alert">{notice}</p>}
      <section className="club-welcome">
        <div>
          <p className="eyebrow">Club management</p>
          <h1>Club dashboard</h1>
          <p>Manage your club events and membership from one place.</p>
        </div>
      </section>

      <div className="club-content-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="eyebrow">Club calendar</p><h2>Upcoming activities</h2></div>
            <Link to="/club/events">Manage events <ArrowRight size={15} /></Link>
          </div>
          {isLoading ? (
            <SkeletonRows count={3} className="club-event-list" />
          ) : upcomingEvents.length === 0 ? (
            <p className="reg-empty">Your clubs have not posted any events yet.</p>
          ) : (
            <div className="club-event-list">
              {upcomingEvents.map((event) => (
                <article className="admin-panel club-event-row" key={event.id}>
                  <div className="club-event-date">
                    <CalendarDays size={18} />
                    <b>{event.date}</b>
                  </div>
                  <div>
                    <span className={`admin-status admin-status-${event.approvalStatus.toLowerCase()}`}>
                      {approvalLabels[event.approvalStatus] || event.approvalStatus}
                    </span>
                    <p className="club-event-owner">{event.clubName}</p>
                    <h2>{event.title}</h2>
                    <span className="club-event-location">
                      <MapPin size={14} /> {event.location} · {event.time}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="eyebrow">Membership</p><h2>Club members</h2></div>
            <Link to="/club/members">Manage members <ArrowRight size={15} /></Link>
          </div>
          {membersNotice && (
            <p className="page-notice page-notice-error" role="alert">{membersNotice}</p>
          )}
          {isLoadingMembers ? (
            <SkeletonRows count={3} className="club-member-list" />
          ) : members.length === 0 ? (
            <p className="reg-empty"><Users size={16} /> No members have been added yet.</p>
          ) : (
            <>
              <ul className="club-member-list">
                {members.slice(0, 5).map((member) => (
                  <li className="club-member-row" key={`${member.clubId}-${member.id}`}>
                    <div className="club-member-identity">
                      <span className="club-member-avatar">
                        {member.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                      </span>
                      <div>
                        <strong>{member.name}</strong>
                        <small>{member.clubName} · {member.role}</small>
                      </div>
                    </div>
                    <span className={`admin-status admin-status-${member.status.toLowerCase()}`}>
                      {member.status}
                    </span>
                  </li>
                ))}
              </ul>
              {members.length > 5 && (
                <p className="club-member-summary">
                  Showing 5 of {members.length} members across your clubs.
                </p>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default ClubDashboard;
