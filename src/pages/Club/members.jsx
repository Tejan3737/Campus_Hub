import { useEffect, useMemo, useState } from "react";
import { Search, UserMinus, UserPlus } from "lucide-react";
import { api } from "../../services/api";

const INITIAL_MEMBERS = [
  { name: "Rohan Gupta", email: "rohan.techclub@campus.edu", role: "Club lead", status: "Active" },
  { name: "Priya Verma", email: "priya.verma@campus.edu", role: "Design lead", status: "Active" },
  { name: "Arjun Mehta", email: "arjun.mehta@campus.edu", role: "Member", status: "Pending" },
  { name: "Maya Singh", email: "maya.singh@campus.edu", role: "Member", status: "Active" },
  { name: "Kabir Rao", email: "kabir.rao@campus.edu", role: "Member", status: "Active" },
];

export function ClubMembers() {
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.getClubMembers(1).then(setMembers).catch(() => {});
  }, []);

  const visible = useMemo(() => members.filter((member) => `${member.name} ${member.email} ${member.role}`.toLowerCase().includes(query.toLowerCase())), [members, query]);
  const toggleMember = (email) => {
    const target = members.find((member) => member.email === email);
    if (!target) return;
    const nextStatus = target.status === "Pending" ? "Active" : "Removed";
    setMembers((items) => items.map((member) => member.email === email ? { ...member, status: nextStatus } : member));
    if (target.id) {
      api.updateClubMemberStatus(1, target.id, nextStatus).catch(() => {});
    }
  };
  return <div className="club-page"><div className="admin-page-heading"><div><p className="eyebrow">Community management</p><h1>Manage members</h1><p>Review membership, assign responsibilities, and keep your community welcoming.</p></div><button className="black-action" type="button"><UserPlus size={16} /> Invite member</button></div><section className="admin-panel admin-table-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input placeholder="Search members..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className="admin-review-count">{members.filter((member) => member.status === "Pending").length} pending requests</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Member</th><th>Role</th><th>Status</th><th>Action</th></tr></thead><tbody>{visible.map((member) => <tr key={member.email}><td><div className="admin-person"><span>{member.name.split(" ").map((part) => part[0]).join("")}</span><div><b>{member.name}</b><small>{member.email}</small></div></div></td><td>{member.role}</td><td><span className={`admin-status admin-status-${member.status.toLowerCase()}`}>{member.status}</span></td><td><button className="admin-row-action" type="button" onClick={() => toggleMember(member.email)}><UserMinus size={15} /> {member.status === "Pending" ? "Approve" : "Remove"}</button></td></tr>)}</tbody></table></div></section></div>;
}

export default ClubMembers;
