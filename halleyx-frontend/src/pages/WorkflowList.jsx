import { useEffect, useState } from "react";
import { listWorkflows } from "../api/workflowApi";
import { Link } from "react-router-dom";
import WorkflowTable from "../components/WorkflowTable";
import { Search } from "lucide-react";

const PAGE_SIZE = 5;

export default function WorkflowList() {
  const [workflows, setWorkflows] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await listWorkflows();

        // OLD → NEW order (new workflow last)
        const sorted = [...data].sort(
          (a, b) =>
            new Date(a.createdAt || a._id) -
            new Date(b.createdAt || b._id)
        );

        setWorkflows(sorted);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDeleteFromUI = (id) => {
    setWorkflows((prev) => prev.filter((wf) => wf._id !== id));
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">

      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Workflows</h1>
          <p className="text-gray-600 text-sm">
            Manage your workflows here
          </p>
        </div>

        {/* Search */}
        <div className="flex items-center bg-white rounded-lg px-3 py-2 w-80 shadow-sm">
          <Search size={16} className="text-gray-400" />
          <input
            className="ml-2 outline-none text-sm w-full"
            placeholder="Search Name or Version..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // reset page when searching
            }}
          />
        </div>

        <Link
          to="/workflows/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Create Workflow
        </Link>
      </div>

      <WorkflowTable
        workflows={workflows}
        filter={search}
        page={page}
        setPage={setPage}
        pageSize={PAGE_SIZE}
        onDelete={handleDeleteFromUI}
      />
    </div>
  );
}