import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createWorkflow, getWorkflow, updateWorkflow } from "../api/workflowApi";

import SchemaEditor from "../components/SchemaEditor";
import StepManager from "../components/StepManager";

export default function WorkflowEditor() {

  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [schema, setSchema] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {

    if (!isEditMode) return;

    const fetchWorkflow = async () => {

      try {
        setLoading(true);
        const data = await getWorkflow(id);

        setName(data.name);
        setDescription(data.description);
        setSchema(data.input_schema || {});

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }

    };

    fetchWorkflow();

  }, [id]);

  const handleSave = async () => {

    try {

      setLoading(true);

      const payload = {
        name,
        description,
        input_schema: schema
      };

      if (isEditMode) {

        await updateWorkflow(id, payload);
        alert("Workflow Updated");

      } else {

        const res = await createWorkflow({
          ...payload,
          version: 1,
          is_active: true
        });

        navigate(`/workflows/${res._id}`);

      }

    } catch (err) {

      console.error(err);
      alert("Save failed");

    } finally {

      setLoading(false);

    }

  };

  if (loading) {
    return <div className="p-10 text-gray-500">Loading...</div>;
  }

  return (
    <div className="p-6 space-y-8">

      {/* Page Header */}

      <div className="flex justify-between items-center">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {isEditMode ? "Edit Workflow" : "Create Workflow"}
          </h1>
          <p className="text-sm text-gray-500">
            Configure workflow details and steps
          </p>
        </div>

        <button
          onClick={() => navigate("/workflows")}
          className="text-sm text-gray-500 hover:text-gray-800"
        >
          ← Back
        </button>

      </div>

      {/* Workflow Details */}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-7">

        <h2 className="text-lg font-semibold text-gray-700">
          Workflow Details
        </h2>

        <div className="grid gap-5">

          <div>
            <label className="text-md  font-medium text-gray-600">
              Workflow Name
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-3 shadow-lg text-center rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-md font-medium text-gray-600">
              Description
            </label>

            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-3 shadow-lg text-center rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

        </div>

        <div className="flex justify-end gap-3 pt-4">

          <button
            onClick={() => navigate("/workflows")}
            className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            {isEditMode ? "Update Workflow" : "Create Workflow"}
          </button>

        </div>

      </div>

      {/* Schema Editor */}

      <div className="bg-white rounded-xl shadow-sm p-6">

        <SchemaEditor
          schema={schema}
          setSchema={setSchema}
        />

      </div>

      </div>

      

      {/* Step Manager */}

      {isEditMode && (

        <div className="bg-white border rounded-xl shadow-sm p-6">

          <StepManager workflowId={id} />

        </div>

      )}

    </div>
  );
}