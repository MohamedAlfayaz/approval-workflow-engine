import { useEffect, useState } from "react";
import { listExecutions, deleteExecution } from "../api/workflowApi";
import { useNavigate } from "react-router-dom";
import { Eye, Trash2, Search } from "lucide-react";

const PAGE_SIZE = 5;

export default function AuditLog() {

  const [executions, setExecutions] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchExecutions();
  }, []);

  const fetchExecutions = async () => {
    const res = await listExecutions();

    const sorted = (res.data || []).sort(
      (a, b) => new Date(a.started_at) - new Date(b.started_at)
    );

    setExecutions(sorted);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this execution?")) return;

    await deleteExecution(id);

    setExecutions((prev) =>
      prev.filter((e) => e._id !== id)
    );
  };

  const statusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "canceled":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-blue-100 text-blue-700";
    }
  };

  // SEARCH
  const filtered = executions.filter((e) =>
    e.workflow_name?.toLowerCase().includes(search.toLowerCase())
  );

  // PAGINATION
  const start = (page - 1) * PAGE_SIZE;
  const paginated = filtered.slice(start, start + PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  return (
    <div className="p-4 space-y-3">

      {/* Header */}

      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 pb-2">
            Workflow Audit Logs
          </h1>
          <p className="text-sm text-gray-500">
            Monitor workflow execution history
          </p>
        </div>

        {/* Search */}
        <div className="flex items-center bg-white rounded-lg px-3 py-2 w-80 shadow-sm">
          <Search size={16} className="text-gray-400" />
          <input
            className="ml-2 outline-none text-sm w-full"
            placeholder="Search workflow..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>



      {/* Table */}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <table className="w-full text-sm">

          <thead className="bg-gray-600 text-white uppercase text-xs">
            <tr>
              <th className="p-4">Execution</th>
              <th>Workflow</th>
              <th>Version</th>
              <th>Status</th>
              <th>Triggered By</th>
              <th>Started</th>
              <th>Ended</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>

            {paginated.length === 0 && (
              <tr>
                <td colSpan="8" className="text-center py-12 text-gray-400">
                  No executions found
                </td>
              </tr>
            )}

            {paginated.map((exec, index) => (

              <tr
                key={exec._id}
                className="text-center hover:bg-gray-50 transition"
              >

                <td className="p-4 font-mono text-xs">
                  {`uuid${String(start + index + 1).padStart(3, "0")}`}
                </td>

                <td className="font-medium text-gray-800">
                  {exec.workflow_name}
                </td>

                <td className="text-gray-500">
                  v{exec.workflow_version}
                </td>

                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${statusStyle(exec.status)}`}
                  >
                    {exec.status}
                  </span>
                </td>

                <td className="text-gray-600">
                  {exec.triggered_by}
                </td>

                <td className="text-gray-500">
                  {new Date(exec.started_at).toLocaleString()}
                </td>

                <td className="text-gray-500">
                  {exec.ended_at
                    ? new Date(exec.ended_at).toLocaleString()
                    : "-"}
                </td>

                <td className="flex justify-center gap-3 py-4">

                  <button
                    onClick={() => navigate(`/executions/${exec._id}`)}
                    className="p-2 rounded hover:bg-blue-50 text-blue-600"
                  >
                    <Eye size={18} />
                  </button>

                  <button
                    onClick={() => handleDelete(exec._id)}
                    className="p-2 rounded hover:bg-red-50 text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

        {/* Pagination */}

        <div className="flex justify-between items-center gap-3 p-4 bg-gray-50">

          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            Prev
          </button>

          <span className="text-sm">
            Page {page} / {totalPages || 1}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 border rounded disabled:opacity-40"
          >
            Next
          </button>

        </div>

      </div>

    </div>
  );
}