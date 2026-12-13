import { useEffect, useState } from "react";
import { Search } from "lucide-react";

import { adminRequest, formatDate } from "../api.js";

const PAGE_SIZE = 10;

function Members() {
  const [members, setMembers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [error, setError] = useState("");

  const params = new URLSearchParams({ page, limit: PAGE_SIZE });
  if (search) params.set("search", search);
  const query = params.toString();
  const loading = loadedQuery !== query;

  useEffect(() => {
    adminRequest(`/api/admin/members?${query}`)
      .then((data) => {
        setMembers(data.members);
        setPagination(data.pagination);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadedQuery(query));
  }, [query]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Registered Members</h2>
          <p>
            {pagination ? `${pagination.total} accounts` : "Loading..."}
          </p>
        </div>

        <form className="admin-search" onSubmit={handleSearch}>
          <Search size={16} />
          <input
            type="search"
            placeholder="Search name, email or phone"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </form>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Department</th>
              <th>Grad. Year</th>
              <th>Joined</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {!loading && members.length === 0 && (
              <tr>
                <td colSpan={7} className="admin-empty">
                  No members found.
                </td>
              </tr>
            )}

            {members.map((member) => (
              <tr key={member._id}>
                <td><strong>{member.fullName}</strong></td>
                <td>{member.email}</td>
                <td>{member.phone || "—"}</td>
                <td>{member.department || "—"}</td>
                <td>{member.graduationYear || "—"}</td>
                <td>{formatDate(member.createdAt)}</td>
                <td>
                  <span className={`admin-badge badge-${member.accountStatus}`}>
                    {member.accountStatus === "rejected" ? "disabled" : "active"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="admin-pagination">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage}
            onClick={() => setPage((value) => value - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Members;
