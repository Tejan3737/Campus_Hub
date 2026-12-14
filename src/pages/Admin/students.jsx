import { useEffect, useMemo, useState } from "react";
import { Search, UserCheck, UserX } from "lucide-react";
import { api } from "../../services/api";

const INITIAL_STUDENTS = [
  {
    name: "Tejan Sharma",
    email: "tejan.sharma@campus.edu",
    course: "B.Tech CSE",
    year: "Year 2",
    status: "Active",
  },
  {
    name: "Priya Verma",
    email: "priya.verma@campus.edu",
    course: "B.Des Interaction",
    year: "Year 3",
    status: "Active",
  },
  {
    name: "Arjun Mehta",
    email: "arjun.mehta@campus.edu",
    course: "B.Tech ECE",
    year: "Year 1",
    status: "Pending",
  },
  {
    name: "Maya Singh",
    email: "maya.singh@campus.edu",
    course: "B.A. Economics",
    year: "Year 2",
    status: "Active",
  },
  {
    name: "Kabir Rao",
    email: "kabir.rao@campus.edu",
    course: "B.Tech CSE",
    year: "Year 4",
    status: "Suspended",
  },
];

export function AdminStudents() {
  const [studentList, setStudentList] = useState(INITIAL_STUDENTS);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.getStudents().then(setStudentList).catch(() => {});
  }, []);

  const toggleStatus = (student) => {
    const nextStatus = student.status === "Suspended" ? "Active" : "Suspended";
    setStudentList((items) =>
      items.map((item) =>
        item.email === student.email ? { ...item, status: nextStatus } : item,
      ),
    );
    if (student.id) {
      api.updateStudentStatus(student.id, nextStatus).catch(() => {});
    }
  };

  const students = useMemo(
    () =>
      studentList.filter(
        (student) =>
          (filter === "All" || student.status === filter) &&
          `${student.name} ${student.email} ${student.course}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [studentList, filter, query],
  );
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Directory management</p>
          <h1>Students</h1>
          <p>Search, review, and manage student access across the campus.</p>
        </div>
        <button className="black-action" type="button">
          Export directory
        </button>
      </div>
      <section className="admin-panel admin-table-panel">
        <div className="admin-toolbar">
          <label className="admin-search">
            <Search size={16} />
            <input
              placeholder="Search students..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="admin-filter-buttons">
            {["All", "Active", "Pending", "Suspended"].map((item) => (
              <button
                className={filter === item ? "is-active" : ""}
                type="button"
                key={item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Programme</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.email}>
                  <td>
                    <div className="admin-person">
                      <span>
                        {student.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <div>
                        <b>{student.name}</b>
                        <small>{student.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {student.course}
                    <small className="admin-cell-subtext">{student.year}</small>
                  </td>
                  <td>
                    <span
                      className={`admin-status admin-status-${student.status.toLowerCase()}`}
                    >
                      {student.status}
                    </span>
                  </td>
                  <td>
                    <button className="admin-row-action" type="button" onClick={() => toggleStatus(student)}>
                      {student.status === "Suspended" ? (
                        <>
                          <UserCheck size={15} /> Restore
                        </>
                      ) : (
                        <>
                          <UserX size={15} /> Manage
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminStudents;
