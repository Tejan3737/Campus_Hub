import { useEffect, useState } from "react";
import { Check, MoreHorizontal, Users } from "lucide-react";
import { api } from "../../services/api";

const INITIAL_CLUBS = [
  {
    id: 1,
    name: "Coding Club",
    category: "Technology",
    members: 186,
    lead: "Rohan Gupta",
    status: "Active",
  },
  {
    id: 2,
    name: "Cultural Society",
    category: "Arts & Culture",
    members: 142,
    lead: "Ananya Kapoor",
    status: "Active",
  },
  {
    id: 3,
    name: "Sports Club",
    category: "Sports",
    members: 218,
    lead: "Vikram Singh",
    status: "Active",
  },
  {
    id: 4,
    name: "Photography Circle",
    category: "Creative",
    members: 76,
    lead: "Ishita Rao",
    status: "Pending",
  },
];

export function AdminClubs() {
  const [clubs, setClubs] = useState(INITIAL_CLUBS);

  useEffect(() => {
    api.getClubs().then(setClubs).catch(() => {});
  }, []);

  const approve = async (club) => {
    setClubs((items) =>
      items.map((item) =>
        item.name === club.name ? { ...item, status: "Active" } : item,
      ),
    );
    if (club.id) {
      api.approveClub(club.id).catch(() => {});
    }
  };
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Community management</p>
          <h1>Clubs</h1>
          <p>Keep student communities healthy, active, and well supported.</p>
        </div>
        <button className="black-action" type="button">
          Add club
        </button>
      </div>
      <div className="admin-club-grid">
        {clubs.map((club) => (
          <article className="admin-club-card" key={club.name}>
            <div className="admin-club-card-top">
              <div className="admin-club-mark">{club.name.slice(0, 1)}</div>
              <button
                className="admin-icon-action"
                type="button"
                aria-label={`More actions for ${club.name}`}
              >
                <MoreHorizontal size={19} />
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
              >
                <Check size={15} /> Approve club
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export default AdminClubs;
