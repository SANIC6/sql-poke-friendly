
export interface Pokemon {
  id: number;
  name: string;
  type: string;
  hp: number;
  attack: number;
  defense: number;
}

export enum SqlBlockType {
  COMMAND = 'COMMAND',
  COLUMN = 'COLUMN',
  TABLE = 'TABLE',
  OPERATOR = 'OPERATOR',
  VALUE = 'VALUE'
}

export interface SqlBlock {
  id: string;
  text: string;
  type: SqlBlockType;
  value: string;
}

export interface Lesson {
  id: number;
  title: string;
  topic: string;
  description: string;
  instructions: string;
  hint: string; // Static hint to replace AI assistance
  expectedQuery: string[]; 
  availableBlocks: SqlBlock[];
  databaseSnapshot: Pokemon[];
  successMessage: string;
}
