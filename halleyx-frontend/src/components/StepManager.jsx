import { useState, useEffect } from "react";
import { addStep, listSteps } from "../api/workflowApi";
import { PlusCircle } from "lucide-react";
import RuleManager from "./RuleManager";

export default function StepManager({ workflowId }) {

  const [steps, setSteps] = useState([]);
  const [stepName, setStepName] = useState("");
  const [stepType, setStepType] = useState("approval");
  const [assigneeEmail, setAssigneeEmail] = useState("");
  const [instructions, setInstructions] = useState("");

  const loadSteps = async () => {

    const res = await listSteps(workflowId);
    const data = res.data || res;

    setSteps(data);

  };

  useEffect(() => {

    if (workflowId) {
      loadSteps();
    }

  }, [workflowId]);

  const handleAddStep = async () => {

    if (!stepName) {
      alert("Step name required");
      return;
    }

    const payload = {
      name: stepName,
      step_type: stepType,
      order: steps.length + 1,
      metadata: {
        assignee_email: assigneeEmail,
        instructions: instructions
      }
    };

    const res = await addStep(workflowId, payload);

    setSteps([...steps, res]);

    setStepName("");

  };

  const typeColor = (type) => {
    switch (type) {
      case "approval":
        return "bg-green-100 text-green-700";
      case "notification":
        return "bg-purple-100 text-purple-700";
      case "task":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex justify-between items-center">

        <h2 className="text-lg font-semibold text-gray-800">
          Workflow Steps
        </h2>

      </div>

      {/* Add Step */}

      <div className="bg-white rounded-xl p-4 flex gap-3 items-center">

        <input
          placeholder="Step name"
          className="shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2 flex-1"
          value={stepName}
          onChange={(e) => setStepName(e.target.value)}
        />
        <input
          placeholder="Assignee Email"
          className="shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2 flex-1"
          value={assigneeEmail}
          onChange={(e) => setAssigneeEmail(e.target.value)}
        />

        <input
          placeholder="Instructions"
          className="shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2 flex-1"
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />

        <select
          className="shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-lg px-3 py-2"
          value={stepType}
          onChange={(e) => setStepType(e.target.value)}
        >
          <option value="approval">Approval</option>
          <option value="notification">Notification</option>
          <option value="task">Task</option>
        </select>

        <button
          onClick={handleAddStep}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <PlusCircle size={18} />
          Add Step
        </button>

      </div>

      {/* Steps List */}

      {steps.length === 0 && (

        <div className="text-gray-500 text-sm border rounded-lg p-6 text-center bg-gray-50">
          No steps added yet.
        </div>

      )}

      {steps.map((step, index) => (

        <div
          key={step._id}
          className="bg-white rounded-xl shadow-sm"
        >

          {/* Step Header */}

          <div className="flex justify-between items-center px-5 py-3 bg-gray-600 rounded-t-xl">

            <div className="flex  items-center gap-3">

              <div className="text-sm font-mono text-white">
                Step {index + 1}
              </div>

              <div className="font-medium text-white">
                {step.name}
              </div>

            </div>

            <span
              className={`px-3 py-1 text-xs rounded-full ${typeColor(step.step_type)}`}
            >
              {step.step_type}
            </span>

          </div>

          {/* Rules Section */}

          <div className="p-4">

            <RuleManager
              stepId={step._id}
              steps={steps}
            />

          </div>

        </div>

      ))}

    </div>
  );
}