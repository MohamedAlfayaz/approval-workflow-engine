const statusColor = (status) => {
  switch (status) {
    case "completed":
      return "bg-green-500";
    case "failed":
      return "bg-red-500";
    case "in_progress":
      return "bg-blue-500";
    default:
      return "bg-gray-300";
  }
};

const statusLabel = (status) => {
  switch (status) {
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "in_progress":
      return "In Progress";
    default:
      return "Pending";
  }
};

export default function ExecutionProgress({ logs = [] }) {

  if (!logs.length) {
    return (
      <div className="bg-white border rounded-xl p-6 text-sm text-gray-500">
        No progress yet.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">

      <h2 className="text-lg font-semibold text-gray-800 mb-6">
        Execution Progress
      </h2>

      <div className="space-y-6">

        {logs.map((log, index) => (

          <div key={index} className="flex gap-4">

            {/* Timeline indicator */}

            <div className="flex flex-col items-center">

              <div
                className={`w-4 h-4 rounded-full ${statusColor(
                  log.status
                )}`}
              />

              {index !== logs.length - 1 && (
                <div className="w-[2px] h-full bg-gray-200" />
              )}

            </div>

            {/* Step Info */}

            <div className="flex-1">

              <div className="flex justify-between items-center">

                <div className="font-medium text-gray-800">
                  Step {index + 1} — {log.step_name}
                </div>

                <span className="text-xs text-gray-500">
                  {statusLabel(log.status)}
                </span>

              </div>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}