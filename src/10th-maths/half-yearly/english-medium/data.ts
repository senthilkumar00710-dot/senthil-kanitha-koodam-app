export interface ExamResource {
  id: string;
  standard: string;
  subject: string;
  examType: string;
  medium: "Tamil Medium" | "English Medium";
  year: string;
  title: string;
  driveUrl: string;
}

export const class10HalfYearlyEnglishMediumData: ExamResource[] = [
  {
    id: "10-maths-hy-2026-em",
    standard: "10th Standard",
    subject: "Mathematics",
    examType: "Half Yearly Examination",
    medium: "English Medium",
    year: "2026",
    title: "10 maths theni dt em",
    driveUrl: "https://drive.google.com/file/d/1crun_LZhBhZT7-GFiqPJh-p1L-T6pVH-/view"
  }
];

