import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  startExecution,
  getExecution,
  approveExecution,
  cancelExecution,
  retryExecution,
  getWorkflow,
} from "../api/workflowApi";

import ExecutionProgress from "../components/ExecutionProgress";
import ExecutionLogs from "../components/ExecutionLogs";

export default function WorkflowExecute() {

  const { id } = useParams();

  const [workflowName, setWorkflowName] = useState("");
  const [execution, setExecution] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    amount: "",
    country: "",
    department: "",
    priority: "",
  });

  useEffect(() => {
    const fetchWorkflow = async () => {
      const wf = await getWorkflow(id);
      setWorkflowName(wf.name);
    };

    fetchWorkflow();
  }, [id]);

  useEffect(() => {

    if (!execution) return;

    const interval = setInterval(async () => {
      const updated = await getExecution(execution._id);
      setExecution(updated);
    }, 3000);

    return () => clearInterval(interval);

  }, [execution]);

  const handleStart = async () => {

    if (!formData.amount || !formData.country || !formData.priority) {
      alert("Amount, Country and Priority are required");
      return;
    }

    setLoading(true);

    try {

      const exec = await startExecution(id, {
        ...formData,
        amount: Number(formData.amount),
      });

      setExecution(exec);

    } catch (err) {

      alert(err.response?.data?.error || "Execution failed");

    } finally {

      setLoading(false);

    }

  };

  const handleApprove = async () => {

    const updated = await approveExecution(
      execution._id,
      "manager123"
    );

    setExecution(updated);

  };

  const handleCancel = async () => {

    const updated = await cancelExecution(execution._id);

    setExecution(updated);

  };

  const handleRetry = async () => {

    try {

      const updated = await retryExecution(execution._id);

      setExecution(updated);

    } catch (err) {

      alert(err.response?.data?.message || "Retry failed");

    }

  };

  const statusColor = (status) => {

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

  return (

    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* Header */}

      <div>

        <h1 className="text-2xl font-bold text-gray-800">
          {workflowName} Execution
        </h1>

        <p className="text-sm text-gray-500">
          Start and monitor workflow execution
        </p>

      </div>

      {/* Start Execution Form */}

      {!execution && (

        <div className="bg-white rounded-xl shadow-lg p-6 space-y-4">

          <h2 className="font-semibold text-gray-700">
            Start Execution
          </h2>

          <div className="grid grid-cols-2 gap-4">

            <input
              type="number"
              placeholder="Amount"
              className="focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2"
              value={formData.amount}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  amount: e.target.value,
                })
              }
            />

            <input
              placeholder="Country"
              className="focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2"
              value={formData.country}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  country: e.target.value,
                })
              }
            />

            <input
              placeholder="Department"
              className="focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2"
              value={formData.department}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  department: e.target.value,
                })
              }
            />

            <select
              className="focus:outline-none text-gray-700 focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2"
              value={formData.priority}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  priority: e.target.value,
                })
              }
            >
              <option value="">Select Priority</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

          </div>

          <button
            onClick={handleStart}
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {loading ? "Starting..." : "Start Execution"}
          </button>

        </div>

      )}

      {/* Execution Status */}

      <div className="grid grid-cols-2 gap-2">

        {execution && (

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">

          <h2 className="text-lg font-semibold text-gray-700">
            Execution Status
          </h2>

          <div className="grid grid-cols-3 gap-4 text-sm">

            <div>
              <div className="text-gray-500">Execution ID</div>
              <div className="font-mono">
                uuid{execution._id.slice(0, 4)}
              </div>
            </div>

            <div>
              <div className="text-gray-500">Status</div>
              <span className={`px-2 py-1 text-xs rounded ${statusColor(execution.status)}`}>
                {execution.status}
              </span>
            </div>

            <div>
              <div className="text-gray-500">Triggered By</div>
              <div>{execution.triggered_by}</div>
            </div>

          </div>

          <div className="flex gap-3 pt-3">

            {execution.status === "in_progress" &&
              execution.logs.length > 0 &&
              execution.logs[
                execution.logs.length - 1
              ].step_type === "approval" && (

                <button
                  onClick={handleApprove}
                  className="bg-green-600 text-white px-4 py-1 rounded"
                >
                  Approve
                </button>
              )}

            {execution.status === "in_progress" && (

              <button
                onClick={handleCancel}
                className="bg-red-600 text-white px-4 py-1 rounded"
              >
                Cancel
              </button>

            )}

            {execution.status === "failed" && (

              <button
                onClick={handleRetry}
                className="bg-yellow-500 text-white px-4 py-1 rounded"
              >
                Retry
              </button>

            )}

          </div>

        </div>

      )}

      {/* Progress */}

      {execution && (
        <ExecutionProgress logs={execution.logs} />
      )}

      </div>

      

      {/* Logs */}

      {execution && (
        <ExecutionLogs logs={execution.logs} />
      )}

    </div>

  );

}