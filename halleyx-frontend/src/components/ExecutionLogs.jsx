const formatDuration = (start, end) => {
  if (!start || !end) return "Running...";

  const diff = new Date(end) - new Date(start);
  const seconds = Math.floor(diff / 1000);

  const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mins = String(
    Math.floor((seconds % 3600) / 60)
  ).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return `${hrs}:${mins}:${secs}`;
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

export default function ExecutionLogs({ logs = [], steps = [] }) {

  if (logs.length === 0) {
    return (
      <div className="bg-white border rounded-xl p-6 text-sm text-gray-500">
        No execution logs yet.
      </div>
    );
  }

  return (
    <div className="shadow-lg bg-gray-100 rounded-xl shadow-sm p-6">

      <h2 className="text-lg font-semibold text-gray-800">
        Execution Logs
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {logs.map((log, index) => (

          <div
            key={index}
            className="shadow-xl rounded-lg p-4 bg-gray-50 transition"
          >

            {/* Step Header */}

            <div className="flex justify-between items-center mb-3">

              <div className="font-medium text-gray-800">
                Step {index + 1} — {log.step_name}
              </div>

              <span
                className={`px-2 py-1 text-xs rounded ${statusStyle(
                  log.status
                )}`}
              >
                {log.status}
              </span>

            </div>

            {/* Meta Info */}

            <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">

              <div>
                <div className="text-gray-400 text-xs">
                  Approver
                </div>
                <div>{log.approver_id || "N/A"}</div>
              </div>

              <div>
                <div className="text-gray-400 text-xs">
                  Next Step
                </div>

                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {steps?.find(s => s._id === log.selected_next_step)?.name || "END"}
                </span>
              </div>

              <div>
                <div className="text-gray-400 text-xs">
                  Duration
                </div>
                <div>
                  {formatDuration(
                    log.started_at,
                    log.ended_at
                  )}
                </div>
              </div>

            </div>

            {/* Rules */}

            {log.evaluated_rules && (
              <div className="mt-4">

                <div className="text-xs text-gray-500 mb-1">
                  Rules Evaluated
                </div>

                <pre className="bg-gray-100 text-xs p-3 rounded overflow-x-auto">
                  {JSON.stringify(
                    log.evaluated_rules,
                    null,
                    2
                  )}
                </pre>

              </div>
            )}

          </div>

        ))}

      </div>

    </div>
  );
}