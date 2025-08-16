
export type ActionType = 'GENERATE_TEXT' | 'GENERATE_IMAGE' | 'WEB_SEARCH' | 'EXTERNAL_LINK';

export interface ActionableItem {
  type: ActionType;
  prompt: string; // Used for GENERATE_TEXT, GENERATE_IMAGE, WEB_SEARCH
  url?: string;   // Used for EXTERNAL_LINK
}

export interface Task {
  id: string; // A unique ID for managing state
  title: string;
  description: string;
  actionableItem: ActionableItem;
}

export interface SolutionCategory {
  category: string;
  tasks: Task[];
}

export interface SolutionPlan {
  projectName: string;
  solutions: SolutionCategory[];
}
