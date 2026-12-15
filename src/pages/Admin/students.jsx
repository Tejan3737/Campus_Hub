import { useEffect, useMemo, useState } from "react";
import { Search, UserCheck, UserX } from "lucide-react";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonTableRows } from "../../components/Skeletons";

export function AdminStudents() {
  const [studentList, setStudentList] = useState([]);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getStudents()
      .then((rows) => {
        if (isMounted) setStudentList(rows);
      })
      .catch((error) => {
        if (isMounted) setNotice(`Unable to load students: ${error.message}`);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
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
  const pagination = usePagination(students, 10, `${filter}|${query}`);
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
      {notice && <p className="page-notice" role="alert">{notice}</p>}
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
          <table className="admin-table" aria-busy={isLoading}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Programme</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <SkeletonTableRows columns={4} count={6} />
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="admin-cell-subtext">
                    No students found.
                  </td>
                </tr>
              ) : pagination.pageItems.map((student) => (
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
        {!isLoading && (
          <Pagination
            {...pagination}
            onPageChange={pagination.setPage}
            totalItems={students.length}
          />
        )}
      </section>
    </div>
  );
}

export default AdminStudents;
