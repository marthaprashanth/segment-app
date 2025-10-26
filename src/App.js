import { useState } from "react";
import "./App.css";

const schemaOptions = [
  { label: "First Name", value: "first_name" },
  { label: "Last Name", value: "last_name" },
  { label: "Gender", value: "gender" },
  { label: "Age", value: "age" },
  { label: "Account Name", value: "account_name" },
  { label: "City", value: "city" },
  { label: "State", value: "state" },
];

function App() {
  const [showPopup, setShowPopup] = useState(false);
  const [segmentName, setSegmentName] = useState("");
  const [selectedSchemas, setSelectedSchemas] = useState([]);
  const [newSchema, setNewSchema] = useState("");

  const handleAddSchema = () => {
    if (newSchema && !selectedSchemas.includes(newSchema)) {
      setSelectedSchemas([...selectedSchemas, newSchema]);
      setNewSchema("");
    }
  };

  const handleChange = (index, value) => {
    const updated = [...selectedSchemas];
    updated[index] = value;
    setSelectedSchemas(updated);
  };

  const handleSave = async () => {
    try {
      if (!segmentName.trim()) {
        alert("Please enter a segment name");
        return;
      }

      if (selectedSchemas.length === 0) {
        alert("Please add at least one schema");
        return;
      }

      const formattedSchema = selectedSchemas.map((value) => {
        const label = schemaOptions.find((o) => o.value === value)?.label;
        return { [value]: label };
      });

      const payload = {
        segment_name: segmentName,
        schema: formattedSchema,
      };

      console.log("Sending Data:", payload);

      const response = await fetch(
        "https://webhook.site/75fddda9-8d01-411c-8df2-85ee06cf99a3",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const raw = await response.text();
      console.log("Raw response:", raw);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      try {
        const data = JSON.parse(raw);
        console.log("Parsed JSON:", data);
      } catch (err) {
        console.warn("Response was not valid JSON.", err.message);
      }

      alert("Segment saved successfully!");
      setShowPopup(false);
      setSegmentName("");
      setSelectedSchemas([]);
    } catch (error) {
      console.error("Error details:", error);
      alert(`Failed to save segment: ${error.message}`);
    }
  };

  const availableOptions = schemaOptions.filter(
    (opt) => !selectedSchemas.includes(opt.value)
  );

  return (
    <div className="app">
      <button className="save-btn" onClick={() => setShowPopup(true)}>
        Save segment
      </button>

      {showPopup && (
        <div className="modal">
          <div className="modal-content">
            <h2>Saving Segment</h2>

            <label htmlFor="segmentName">Name of the segment:</label>
            <input
              id="segmentName"
              type="text"
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
              placeholder="Enter the segment name"
            />

            <div className="schema-box">
              {selectedSchemas.map((schema) => (
                <select
                  key={schema}
                  value={schema}
                  onChange={(e) => handleChange(schema, e.target.value)}
                >
                  {schemaOptions.map((opt) => (
                    <option
                      key={opt.value}
                      value={opt.value}
                      disabled={
                        selectedSchemas.includes(opt.value) &&
                        opt.value !== schema
                      }
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              ))}
            </div>

            <div className="add-schema">
              <select
                value={newSchema}
                onChange={(e) => setNewSchema(e.target.value)}
              >
                <option value="">Add schema to segment</option>
                {availableOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button className="add-btn" onClick={handleAddSchema}>
                + Add new schema
              </button>
            </div>

            <div className="actions">
              <button onClick={handleSave}>Save the Segment</button>
              <button onClick={() => setShowPopup(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
