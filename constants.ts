
import { Pokemon, Lesson, SqlBlockType } from './types';

export const POKEMON_DB: Pokemon[] = [
  { id: 1, name: 'Bulbasaur', type: 'Grass', hp: 45, attack: 49, defense: 49 },
  { id: 4, name: 'Charmander', type: 'Fire', hp: 39, attack: 52, defense: 43 },
  { id: 7, name: 'Squirtle', type: 'Water', hp: 44, attack: 48, defense: 65 },
  { id: 25, name: 'Pikachu', type: 'Electric', hp: 35, attack: 55, defense: 40 },
  { id: 143, name: 'Snorlax', type: 'Normal', hp: 160, attack: 110, defense: 65 },
  { id: 150, name: 'Mewtwo', type: 'Psychic', hp: 106, attack: 110, defense: 90 },
];

export const LESSONS: Lesson[] = [
  {
    id: 1,
    topic: 'Basic Retrieval',
    title: 'The SELECT Statement',
    description: 'Welcome to the world of PokeSQL! To see all Pokemon in our database, we use the SELECT command. Think of it like opening your Pokedex.',
    instructions: 'Build a query to select everything from the pokemon table.',
    hint: 'Start with SELECT, then use * to mean "everything", and finally use FROM to point to the table.',
    expectedQuery: ['SELECT', '*', 'FROM', 'pokemon'],
    availableBlocks: [
      { id: 'b1', text: 'SELECT', type: SqlBlockType.COMMAND, value: 'SELECT' },
      { id: 'b2', text: '*', type: SqlBlockType.COLUMN, value: '*' },
      { id: 'b3', text: 'FROM', type: SqlBlockType.COMMAND, value: 'FROM' },
      { id: 'b4', text: 'pokemon', type: SqlBlockType.TABLE, value: 'pokemon' },
      { id: 'b5', text: 'WHERE', type: SqlBlockType.COMMAND, value: 'WHERE' },
    ],
    databaseSnapshot: POKEMON_DB,
    successMessage: "Great job! You've retrieved the entire Pokedex database."
  },
  {
    id: 2,
    topic: 'Filtering Columns',
    title: 'Choosing Columns',
    description: 'Sometimes you don\'t need all the data. You can specify exactly which columns you want to see by listing them after SELECT.',
    instructions: 'Select just the name of every pokemon.',
    hint: 'Instead of using *, place the specific column block (name) immediately after SELECT.',
    expectedQuery: ['SELECT', 'name', 'FROM', 'pokemon'],
    availableBlocks: [
      { id: 'b1', text: 'SELECT', type: SqlBlockType.COMMAND, value: 'SELECT' },
      { id: 'b2', text: 'name', type: SqlBlockType.COLUMN, value: 'name' },
      { id: 'b3', text: 'FROM', type: SqlBlockType.COMMAND, value: 'FROM' },
      { id: 'b4', text: 'pokemon', type: SqlBlockType.TABLE, value: 'pokemon' },
      { id: 'b5', text: 'type', type: SqlBlockType.COLUMN, value: 'type' },
    ],
    databaseSnapshot: POKEMON_DB,
    successMessage: "Perfect! Now you're focusing on just the names."
  },
  {
    id: 3,
    topic: 'Conditional Logic',
    title: 'The WHERE Clause',
    description: 'The WHERE clause lets you filter rows. It\'s like searching for a specific type of Pokemon in high grass.',
    instructions: 'Find all pokemon where the type is Electric.',
    hint: 'A WHERE clause needs three things: the column (type), an operator (=), and a value (\'Electric\').',
    expectedQuery: ['SELECT', '*', 'FROM', 'pokemon', 'WHERE', 'type', '=', "'Electric'"],
    availableBlocks: [
      { id: 'b1', text: 'SELECT', type: SqlBlockType.COMMAND, value: 'SELECT' },
      { id: 'b2', text: '*', type: SqlBlockType.COLUMN, value: '*' },
      { id: 'b3', text: 'FROM', type: SqlBlockType.COMMAND, value: 'FROM' },
      { id: 'b4', text: 'pokemon', type: SqlBlockType.TABLE, value: 'pokemon' },
      { id: 'b5', text: 'WHERE', type: SqlBlockType.COMMAND, value: 'WHERE' },
      { id: 'b6', text: 'type', type: SqlBlockType.COLUMN, value: 'type' },
      { id: 'b7', text: '=', type: SqlBlockType.OPERATOR, value: '=' },
      { id: 'b8', text: "'Electric'", type: SqlBlockType.VALUE, value: "'Electric'" },
    ],
    databaseSnapshot: POKEMON_DB,
    successMessage: "Bzzzt! You found Pikachu!"
  }
];
