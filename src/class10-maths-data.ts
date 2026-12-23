export interface Class10ResourceItem {
  id: string;
  title: string;
  url: string;
  year?: string;
  note?: string;
}

export interface Class10SubSection {
  id: string;
  tamilTitle: string;
  englishTitle: string;
  items: Class10ResourceItem[];
}

export interface Class10MediumSection {
  medium: "Tamil" | "English";
  label: string;
  subSections: Class10SubSection[];
}

export const CLASS_10_12_SUBSECTIONS_TEMPLATE: Omit<Class10SubSection, "items">[] = [
  { id: "first-mid-term", tamilTitle: "முதல் இடைப்பருவத் தேர்வு", englishTitle: "First Mid-Term Test" },
  { id: "second-mid-term", tamilTitle: "இரண்டாவது இடைப்பருவத் தேர்வு", englishTitle: "Second Mid-Term Test" },
  { id: "third-mid-term", tamilTitle: "மூன்றாவது இடைப்பருவத் தேர்வு", englishTitle: "Third Mid-Term Test" },
  { id: "quarterly-exam", tamilTitle: "காலாண்டுத் தேர்வு", englishTitle: "Quarterly Exam" },
  { id: "half-yearly-exam", tamilTitle: "அரையாண்டுத் தேர்வு", englishTitle: "Half-Yearly Exam" },
  { id: "annual-exam", tamilTitle: "முழு ஆண்டுத் தேர்வு", englishTitle: "Annual Exam" },
  { id: "monthly-test", tamilTitle: "மாதத் தேர்வு", englishTitle: "Monthly Test" },
  { id: "slip-test", tamilTitle: "ஸ்லிப் டெஸ்ட்", englishTitle: "Slip Test" },
  { id: "key-points", tamilTitle: "கீ பாயிண்ட்ஸ்", englishTitle: "Key Points" },
  { id: "study-material", tamilTitle: "ஸ்டடி மெட்டீரியல்", englishTitle: "Study Material" },
  { id: "minimum-level-material", tamilTitle: "மினிமம் லெவல் மெட்டீரியல்", englishTitle: "Minimum Level Material" },
  { id: "important-questions", tamilTitle: "இம்பார்ட்டன்ட் கொஸ்டின்ஸ்", englishTitle: "Important Questions" },
];

export const class10MathsSections: Class10MediumSection[] = [
  {
    medium: "Tamil",
    label: "10-ஆம் வகுப்பு கணிதம் – தமிழ் வழி",
    subSections: CLASS_10_12_SUBSECTIONS_TEMPLATE.map((sec) => ({
      ...sec,
      items: [],
    })),
  },
  {
    medium: "English",
    label: "Class 10 Maths – English Medium",
    subSections: CLASS_10_12_SUBSECTIONS_TEMPLATE.map((sec) => ({
      ...sec,
      items: [],
    })),
  },
];

// பிற்காலத்தில் எதையாவது "Join" (சேர்க்க) செய்ய இந்த உதவிச் செயலியைப் பயன்படுத்தலாம்:
export function joinClass10Item(
  medium: "Tamil" | "English",
  subSectionId: string,
  newItem: Class10ResourceItem
): void {
  const mediumBlock = class10MathsSections.find((m) => m.medium === medium);
  const target = mediumBlock?.subSections.find((s) => s.id === subSectionId);
  if (target) {
    target.items.push(newItem);
  }
}
