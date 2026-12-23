import React, { useState } from "react";
import { class10MathsSections } from "./class10-maths-data";

export default function App() {
  const [selectedMedium, setSelectedMedium] = useState<"Tamil" | "English">("Tamil");
  const [selectedSectionId, setSelectedSectionId] = useState<string>("quarterly-exam");

  const currentMediumBlock =
    class10MathsSections.find((m) => m.medium === selectedMedium) || class10MathsSections[0];

  const currentSubSection =
    currentMediumBlock.subSections.find((s) => s.id === selectedSectionId) ||
    currentMediumBlock.subSections[0];

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: "960px", margin: "0 auto", padding: "20px" }}>
      <h1>செந்தில் கணித கூடம் – 10-ஆம் வகுப்பு கணிதம்</h1>

      <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
        <button
          onClick={() => setSelectedMedium("Tamil")}
          style={{
            padding: "8px 16px",
            cursor: "pointer",
            fontWeight: selectedMedium === "Tamil" ? "bold" : "normal",
          }}
        >
          தமிழ் வழி (Tamil Medium)
        </button>
        <button
          onClick={() => setSelectedMedium("English")}
          style={{
            padding: "8px 16px",
            cursor: "pointer",
            fontWeight: selectedMedium === "English" ? "bold" : "normal",
          }}
        >
          ஆங்கில வழி (English Medium)
        </button>
      </div>

      <h3>{currentMediumBlock.label} – பிரிவுகள்</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
        {currentMediumBlock.subSections.map((sec) => (
          <button
            key={sec.id}
            onClick={() => setSelectedSectionId(sec.id)}
            style={{
              padding: "8px 12px",
              cursor: "pointer",
              fontWeight: currentSubSection.id === sec.id ? "bold" : "normal",
            }}
          >
            {selectedMedium === "Tamil" ? sec.tamilTitle : sec.englishTitle}
          </button>
        ))}
      </div>

      <div style={{ border: "1px solid #ccc", padding: "16px", borderRadius: "6px" }}>
        <h4>
          {selectedMedium === "Tamil"
            ? currentSubSection.tamilTitle
            : currentSubSection.englishTitle}{" "}
          ({currentSubSection.englishTitle})
        </h4>

        {currentSubSection.items.length === 0 ? (
          <p>இந்தப் பிரிவில் இன்னும் இணைப்புகள் சேர்க்கப்படவில்லை. விரைவில் சேர்க்கப்படும்.</p>
        ) : (
          <ul>
            {currentSubSection.items.map((item) => (
              <li key={item.id} style={{ marginBottom: "8px" }}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.title}
                </a>
                {item.year ? ` (${item.year})` : ""}
                {item.note ? ` – ${item.note}` : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
