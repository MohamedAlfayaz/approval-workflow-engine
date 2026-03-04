import { useState, useEffect } from "react";
import {
  addRule,
  listRules,
  updateRule,
  deleteRule
} from "../api/workflowApi";

import { PlusCircle, Pencil, Trash2, Check, X } from "lucide-react";

export default function RuleManager({ stepId, steps }) {

  const [rules, setRules] = useState([]);

  const [condition, setCondition] = useState("");
  const [priority, setPriority] = useState(1);
  const [nextStepId, setNextStepId] = useState("");

  const [editingRule, setEditingRule] = useState(null);

  const loadRules = async () => {

    const res = await listRules(stepId);
    const data = res.data || res;

    setRules(data);

  };

  useEffect(() => {

    if (stepId) {
      loadRules();
    }

  }, [stepId]);

  // ADD RULE
  const handleAddRule = async () => {

    if (!condition) {
      alert("Condition required");
      return;
    }

    await addRule(stepId, {
      condition,
      next_step_id: nextStepId || null,
      priority
    });

    setCondition("");
    setNextStepId("");
    setPriority(1);

    loadRules();

  };

  // DELETE RULE
  const handleDelete = async (id) => {

    if (!window.confirm("Delete rule?")) return;

    await deleteRule(id);

    setRules(rules.filter((r) => r._id !== id));

  };

  // START EDIT
  const startEdit = (rule) => {

    setEditingRule({
      ...rule
    });

  };

  // SAVE EDIT
  const saveEdit = async () => {

    await updateRule(editingRule._id, {
      condition: editingRule.condition,
      next_step_id: editingRule.next_step_id,
      priority: editingRule.priority
    });

    setEditingRule(null);

    loadRules();

  };

  return (
    <div className="space-y-4">

      <h4 className="text-sm font-semibold text-gray-700">
        Step Rules
      </h4>

      {/* RULE TABLE */}

      <div className="border rounded-lg overflow-hidden">

        <div className="grid grid-cols-12 bg-gray-100 text-xs font-medium text-gray-600 uppercase">

          <div className="col-span-5 p-3">Condition</div>
          <div className="col-span-3 p-3">Next Step</div>
          <div className="col-span-2 p-3">Priority</div>
          <div className="col-span-2 p-3 text-center">Actions</div>

        </div>

        {rules.map((rule) => {

          const nextStep = steps.find(
            (s) => s._id === rule.next_step_id
          );

          const isEditing = editingRule?._id === rule._id;

          return (

            <div
              key={rule._id}
              className="grid grid-cols-12 border-t text-sm items-center"
            >

              {/* CONDITION */}

              <div className="col-span-5 p-2">

                {isEditing ? (

                  <input
                    value={editingRule.condition}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        condition: e.target.value
                      })
                    }
                    className="w-full border rounded px-2 py-1"
                  />

                ) : (

                  <span className="font-mono">
                    {rule.condition}
                  </span>

                )}

              </div>

              {/* NEXT STEP */}

              <div className="col-span-3 p-2">

                {isEditing ? (

                  <select
                    value={editingRule.next_step_id || ""}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        next_step_id: e.target.value
                      })
                    }
                    className="w-full border rounded px-2 py-1"
                  >

                    <option value="">END</option>

                    {steps
                      .filter((s) => s._id !== stepId)
                      .map((s) => (

                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>

                      ))}

                  </select>

                ) : (

                  nextStep ? (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                      {nextStep.name}
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded">
                      END
                    </span>
                  )

                )}

              </div>

              {/* PRIORITY */}

              <div className="col-span-2 p-2">

                {isEditing ? (

                  <input
                    type="number"
                    value={editingRule.priority}
                    onChange={(e) =>
                      setEditingRule({
                        ...editingRule,
                        priority: e.target.value
                      })
                    }
                    className="border rounded px-2 py-1 w-full"
                  />

                ) : (

                  rule.priority

                )}

              </div>

              {/* ACTIONS */}

              <div className="col-span-2 flex justify-center gap-2">

                {isEditing ? (

                  <>
                    <button
                      onClick={saveEdit}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Check size={16} />
                    </button>

                    <button
                      onClick={() => setEditingRule(null)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X size={16} />
                    </button>
                  </>

                ) : (

                  <>
                    <button
                      onClick={() => startEdit(rule)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(rule._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>

                )}

              </div>

            </div>

          );

        })}

      </div>

      {/* ADD RULE */}

      <div className="grid grid-cols-12 gap-2 items-center">

        <input
          placeholder="Condition (example: amount > 100)"
          className="col-span-6 border rounded-lg px-3 py-2 text-sm"
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
        />

        <select
          className="col-span-3 border rounded-lg px-3 py-2 text-sm"
          value={nextStepId || ""}
          onChange={(e) => setNextStepId(e.target.value)}
        >

          <option value="">END</option>

          {steps
            ?.filter((s) => s._id !== stepId)
            .map((s) => (

              <option key={s._id} value={s._id}>
                {s.name}
              </option>

            ))}

        </select>

        <input
          type="number"
          min="1"
          className="col-span-1 border rounded-lg px-2 py-2 text-sm"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        />

        <button
          onClick={handleAddRule}
          className="col-span-2 flex items-center justify-center gap-1 bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700"
        >
          <PlusCircle size={16} />
          Add
        </button>

      </div>

    </div>
  );
}