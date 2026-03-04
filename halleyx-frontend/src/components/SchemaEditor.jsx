import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function SchemaEditor({ schema, setSchema }) {
  const [fields, setFields] = useState([]);
  const initialized = useRef(false);

  // Initialize schema (edit mode)
  useEffect(() => {
    if (!schema || initialized.current) return;

    const converted = Object.entries(schema).map(([key, value]) => ({
      name: key,
      type: value.type,
      required: value.required,
      allowed_values: value.allowed_values || [],
    }));

    setFields(converted);
    initialized.current = true;
  }, [schema]);

  // Update parent schema
  useEffect(() => {
    const schemaObject = {};

    fields.forEach((field) => {
      if (!field.name) return;

      schemaObject[field.name] = {
        type: field.type,
        required: field.required,
      };

      if (field.allowed_values?.length > 0) {
        schemaObject[field.name].allowed_values = field.allowed_values;
      }
    });

    setSchema(schemaObject);
  }, [fields]);

  const addField = () => {
    setFields([
      ...fields,
      { name: "", type: "string", required: false, allowed_values: [] },
    ]);
  };

  const deleteField = (index) => {
    const updated = [...fields];
    updated.splice(index, 1);
    setFields(updated);
  };

  return (
    <div className="p-3">

      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-800">
          Input Schema
        </h2>

        <button
          onClick={addField}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-md"
        >
          + Add Field
        </button>
      </div>

      {fields.length === 0 && (
        <p className="text-gray-500 text-sm">
          No fields added yet.
        </p>
      )}

      <div className="space-y-3">
        {fields.map((field, index) => (
          <div
            key={index}
            className="grid grid-cols-12 gap-3 items-center p-3 rounded-lg bg-gray-50"
          >
            {/* Field Name */}
            <input
              placeholder="Field name"
              value={field.name}
              onChange={(e) => {
                const updated = [...fields];
                updated[index].name = e.target.value;
                setFields(updated);
              }}
              className="col-span-4 shadow-md px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            {/* Type */}
            <select
              value={field.type}
              onChange={(e) => {
                const updated = [...fields];
                updated[index].type = e.target.value;
                setFields(updated);
              }}
              className="col-span-3 shadow-md px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="string">String</option>
              <option value="number">Number</option>
              <option value="boolean">Boolean</option>
            </select>

            {/* Required */}
            <label className="col-span-3  flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={field.required}
                onChange={(e) => {
                  const updated = [...fields];
                  updated[index].required = e.target.checked;
                  setFields(updated);
                }}
                className="w-4 h-4"
              />
              Required
            </label>

            {/* Delete Button */}
            <button
              onClick={() => deleteField(index)}
              className="col-span-2 flex justify-center text-red-500 hover:text-red-700"
            >
              <X size={22} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}