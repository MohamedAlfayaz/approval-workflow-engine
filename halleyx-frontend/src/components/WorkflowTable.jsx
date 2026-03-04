import { Link, useNavigate } from "react-router-dom";
import { deleteWorkflow } from "../api/workflowApi";
import { Pencil, Play, Trash2 } from "lucide-react";

export default function WorkflowTable({
  workflows = [],
  onDelete,
  filter = "",
  page,
  setPage,
  pageSize
}) {

  const navigate = useNavigate();

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Delete this workflow?");
    if (!confirmDelete) return;

    try {
      await deleteWorkflow(id);
      onDelete(id);
    } catch {
      alert("Delete failed");
    }
  };

  const filtered = workflows.filter((wf) =>
    wf.name?.toLowerCase().includes(filter.toLowerCase())
    || wf.version?.toString().includes(filter)
  );

  const start = (page - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  const totalPages = Math.ceil(filtered.length / pageSize);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">

      <div className="overflow-x-auto">

        <table className="w-full text-sm">

          <thead className="bg-gray-600 text-white text-center uppercase text-md sticky top-0">
            <tr>
              <th className="p-4 font-medium">ID</th>
              <th className="font-medium">Workflow</th>
              <th className="font-medium">Steps</th>
              <th className="font-medium">Version</th>
              <th className="font-medium">Status</th>
              <th className="text-center font-medium">Actions</th>
            </tr>
          </thead>

          <tbody>

            {paginated.length === 0 && (
              <tr>
                <td colSpan="6" className="py-16 text-center text-gray-400">
                  No workflows found
                </td>
              </tr>
            )}

            {paginated.map((wf, index) => (

              <tr
                key={wf._id}
                className=" text-center hover:bg-gray-50 cursor-pointer transition"
                onClick={() => navigate(`/workflows/${wf._id}`)}
              >

                <td className="p-4 font-mono text-xs text-gray-500">
                  uuid{start + index + 1}
                </td>

                <td className="font-medium text-gray-800">
                  {wf.name}
                </td>

                <td>
                  <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">
                    {wf.step_count}
                  </span>
                </td>

                <td className="text-gray-600">
                  v{wf.version}
                </td>

                <td>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${wf.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                      }`}
                  >
                    {wf.is_active ? "Active" : "Draft"}
                  </span>
                </td>

                <td
                  className="text-center"
                  onClick={(e) => e.stopPropagation()}
                >

                  <div className="flex justify-center gap-2">

                    <Link
                      to={`/workflows/${wf._id}`}
                      className="p-2 rounded-md hover:bg-blue-50 text-blue-600"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </Link>

                    <Link
                      to={`/workflows/${wf._id}/execute`}
                      className="p-2 rounded-md hover:bg-purple-50 text-purple-600"
                      title="Execute"
                    >
                      <Play size={16} />
                    </Link>

                    <button
                      onClick={() => handleDelete(wf._id)}
                      className="p-2 rounded-md hover:bg-red-50 text-red-600"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* Pagination */}

      <div className="flex items-center justify-between px-6 py-3 bg-gray-50">

        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-3 py-1 text-sm border rounded-md disabled:opacity-40"
        >
          Prev
        </button>

        <span className="text-sm text-gray-600">
          Page {page} of {totalPages || 1}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-3 py-1 text-sm border rounded-md disabled:opacity-40"
        >
          Next
        </button>

      </div>

    </div>
  );
}