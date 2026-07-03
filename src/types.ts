export type STEAMModel = "5E" | "EDP";

export interface STEAMPlan {
  id: string;
  name: string;
  topic: string;
  age: string;
  duration: string;
  model: STEAMModel;
  content: string; // Markdown text of the lesson plan
  createdAt: string;
  extraNotes?: string;
}

export type AppView = "dashboard" | "create" | "view-plan" | "library" | "edit-plan" | "manual-builder";
