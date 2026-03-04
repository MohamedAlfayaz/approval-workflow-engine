import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getExecution } from "../api/workflowApi";

import ExecutionProgress from "../components/ExecutionProgress";
import ExecutionLogs from "../components/ExecutionLogs";

export default function ExecutionDetail() {

  const { id } = useParams();
  const [execution, setExecution] = useState(null);

  useEffect(() => {
    fetchExecution();
  }, []);

  const fetchExecution = async () => {
    const res = await getExecution(id);
    setExecution(res);
  };

  const statusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (!execution) {
    return (
      <div className="p-6 text-gray-500">
        Loading execution...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* Page Header */}

      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Execution Details
        </h1>

        <p className="text-sm text-gray-500">
          Monitor workflow execution status and logs
        </p>
      </div>

      {/* Top Section */}

      <div className="grid md:grid-cols-2 gap-6">

        {/* Execution Info */}

        <div className="bg-white rounded-xl shadow-sm p-6">

          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Execution Info
          </h2>

          <div className="grid grid-cols-3 gap-4 text-sm">

            <div>
              <div className="text-gray-400 text-xs">
                Execution ID
              </div>
              <div className="font-mono text-gray-800">
                uuid{execution._id.slice(0,6)}
              </div>
            </div>

            <div>
              <div className="text-gray-400 text-xs">
                Status
              </div>

              <span
                className={`px-2 py-1 text-xs rounded ${statusStyle(
                  execution.status
                )}`}
              >
                {execution.status}
              </span>
            </div>

            <div>
              <div className="text-gray-400 text-xs">
                Triggered By
              </div>
              <div className="text-gray-800">
                {execution.triggered_by}
              </div>
            </div>

          </div>

        </div>

        {/* Execution Progress */}

        <ExecutionProgress logs={execution.logs} />

      </div>

      {/* Execution Logs */}

      <ExecutionLogs logs={execution.logs} steps={execution.steps} />

    </div>
  );
}