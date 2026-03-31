
const initialState = {
  todos: [],
};

const todoReducer = (state = initialState, action) => {
  switch (action.type) {
    case 'todos/addTodo':
      return {
        ...state,
        todos: [...state.todos, action.payload],
      };
    case 'todos/deleteTodo':
      return {
        ...state,
        todos: state.todos.filter((_, index) => index !== action.payload),
      };
    default:
      return state;
  }
};

export const addTodo = (todo) => ({ type: 'todos/addTodo', payload: todo });
export const deleteTodo = (index) => ({ type: 'todos/deleteTodo', payload: index });

export default todoReducer;
