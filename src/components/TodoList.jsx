import React, { useState, useEffect } from "react";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

const priorityRank = { High: 1, Medium: 2, Low: 3 };

const TodoList = () => {
  const [task, setTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("all");
  const [editIndex, setEditIndex] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);

  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!task.trim()) return;

    if (editIndex !== null) {
      setTodos(
        todos.map((t, i) =>
          i === editIndex ? { ...t, text: task, dueDate, priority } : t
        )
      );
      setEditIndex(null);
    } else {
      setTodos([
        ...todos,
        { text: task, completed: false, dueDate, priority },
      ]);
    }

    setTask("");
    setDueDate("");
    setPriority("Medium");
  };

  const toggleComplete = (i) =>
    setTodos(todos.map((t, idx) =>
      idx === i ? { ...t, completed: !t.completed } : t
    ));

  const handleEdit = (i) => {
    const t = todos[i];
    setTask(t.text);
    setDueDate(t.dueDate || "");
    setPriority(t.priority);
    setEditIndex(i);
  };

  const handleDelete = (i) =>
    setTodos(todos.filter((_, idx) => idx !== i));

  // Search
  let processedTodos = todos.filter((t) =>
    t.text.toLowerCase().includes(search.toLowerCase())
  );

  // Filter / Sort dropdown
  if (mode === "completed") processedTodos = processedTodos.filter(t => t.completed);
  if (mode === "pending") processedTodos = processedTodos.filter(t => !t.completed);
  if (mode === "date")
    processedTodos = [...processedTodos].sort(
      (a, b) => new Date(a.dueDate || "9999") - new Date(b.dueDate || "9999")
    );
  if (mode === "priority")
    processedTodos = [...processedTodos].sort(
      (a, b) => priorityRank[a.priority] - priorityRank[b.priority]
    );

  const onDragStart = (i) => setDragIndex(i);
  const onDrop = (i) => {
    const updated = [...todos];
    const dragged = updated[dragIndex];
    updated.splice(dragIndex, 1);
    updated.splice(i, 0, dragged);
    setTodos(updated);
    setDragIndex(null);
  };

  const isOverdue = (date, completed) =>
    date && !completed && new Date(date) < new Date().setHours(0, 0, 0, 0);

  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '1rem'
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* HEADER */}
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '2rem',
          paddingTop: '1rem'
        }}>
          <h1 style={{ 
            color: 'white', 
            fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
            fontWeight: '700',
            marginBottom: '0.5rem',
            textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
          }}>
            My Tasks
          </h1>
          {totalCount > 0 && (
            <p style={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontSize: '0.95rem',
              margin: 0
            }}>
              {completedCount} of {totalCount} completed
            </p>
          )}
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} style={{
          background: 'white',
          padding: 'clamp(1rem, 3vw, 1.5rem)',
          borderRadius: '16px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          marginBottom: '1.5rem'
        }}>
          <div className="row g-2 g-md-3">
            <div className="col-12 col-md-5">
              <input
                className="form-control"
                placeholder="What needs to be done?"
                value={task}
                onChange={(e) => setTask(e.target.value)}
                style={{
                  border: '2px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0.625rem 0.875rem',
                  fontSize: '0.95rem',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div className="col-6 col-md-3">
              <input
                type="date"
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{
                  border: '2px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0.625rem 0.875rem',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            <div className="col-6 col-md-2">
              <select
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{
                  border: '2px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '0.625rem 0.875rem',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            <div className="col-12 col-md-2 d-grid">
              <button
                className="btn"
                style={{
                  background: editIndex !== null ? '#f59e0b' : '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '0.625rem',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.2s',
                  boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 8px rgba(102, 126, 234, 0.3)';
                }}
              >
                {editIndex !== null ? "Update" : <><AddIcon fontSize="small" /> Add</>}
              </button>
            </div>
          </div>
        </form>

        {/* SEARCH + FILTER */}
        <div className="row g-2 g-md-3" style={{ marginBottom: '1.5rem' }}>
          <div className="col-12 col-md-7">
            <input
              className="form-control"
              placeholder="🔍 Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                background: 'white',
                border: '2px solid rgba(255,255,255,0.3)',
                borderRadius: '12px',
                padding: '0.625rem 0.875rem',
                fontSize: '0.95rem',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'white';
                e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(255,255,255,0.3)';
                e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
              }}
            />
          </div>
          <div className="col-12 col-md-5">
            <select
              className="form-select"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              style={{
                background: 'white',
                border: '2px solid rgba(255,255,255,0.3)',
                borderRadius: '12px',
                padding: '0.625rem 0.875rem',
                fontSize: '0.95rem',
                transition: 'all 0.2s',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'white';
                e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(255,255,255,0.3)';
                e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
              }}
            >
              <option value="all">All Tasks</option>
              <option value="completed">✔️ Completed</option>
              <option value="pending">☐ Pending</option>
              <option value="date">📅 Sort by Date</option>
              <option value="priority">⚡ Sort by Priority</option>
            </select>
          </div>
        </div>

        {/* LIST */}
        <div style={{
          background: 'rgba(255,255,255,0.95)',
          borderRadius: '16px',
          padding: 'clamp(0.75rem, 2vw, 1.25rem)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          minHeight: '200px'
        }}>
          {processedTodos.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '3rem 1rem',
              color: '#94a3b8'
            }}>
              <p style={{ fontSize: '3rem', margin: '0 0 1rem 0' }}>📝</p>
              <p style={{ fontSize: '1.1rem', fontWeight: '500', margin: 0 }}>
                {search ? 'No tasks found' : 'No tasks yet'}
              </p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {search ? 'Try a different search' : 'Add a task to get started!'}
              </p>
            </div>
          ) : (
            processedTodos.map((t, i) => (
              <div
                key={i}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(i)}
                style={{
                  background: isOverdue(t.dueDate, t.completed) 
                    ? '#fee2e2' 
                    : t.completed 
                    ? '#f0fdf4'
                    : 'white',
                  border: `2px solid ${
                    isOverdue(t.dueDate, t.completed) 
                      ? '#fecaca' 
                      : t.completed 
                      ? '#bbf7d0'
                      : '#e2e8f0'
                  }`,
                  borderRadius: '12px',
                  padding: 'clamp(0.75rem, 2vw, 1rem)',
                  marginBottom: '0.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  transition: 'all 0.2s',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  gap: 'clamp(0.5rem, 2vw, 0.875rem)',
                  flex: 1,
                  minWidth: 0,
                  alignItems: 'flex-start'
                }}>
                  <span
                    draggable
                    onDragStart={() => onDragStart(i)}
                    style={{ 
                      cursor: 'grab',
                      color: '#94a3b8',
                      marginTop: '2px',
                      flexShrink: 0
                    }}
                  >
                    <DragIndicatorIcon fontSize="small" />
                  </span>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ 
                      fontSize: 'clamp(0.95rem, 2.5vw, 1.05rem)',
                      fontWeight: '500',
                      color: t.completed ? '#64748b' : '#1e293b',
                      textDecoration: t.completed ? 'line-through' : 'none',
                      marginBottom: '0.375rem',
                      wordBreak: 'break-word'
                    }}>
                      {t.text}
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      alignItems: 'center',
                      fontSize: '0.8rem'
                    }}>
                      <span style={{ 
                        color: '#64748b',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        📅 {t.dueDate || "No date"}
                      </span>
                      
                      <span style={{
                        display: 'inline-block',
                        padding: '0.125rem 0.5rem',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: t.priority === "High"
                          ? '#fee2e2'
                          : t.priority === "Medium"
                          ? '#fef3c7'
                          : '#dcfce7',
                        color: t.priority === "High"
                          ? '#dc2626'
                          : t.priority === "Medium"
                          ? '#d97706'
                          : '#16a34a'
                      }}>
                        {t.priority}
                      </span>
                      
                      {isOverdue(t.dueDate, t.completed) && (
                        <span style={{ fontSize: '0.9rem' }}>⏰</span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ 
                  display: 'flex', 
                  gap: '0.375rem',
                  flexShrink: 0,
                  alignItems: 'center'
                }}>
                  <label style={{
                    width: '20px',
                    height: '20px',
                    position: 'relative',
                    cursor: 'pointer',
                    margin: 0
                  }}>
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => toggleComplete(i)}
                      style={{
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        accentColor: '#667eea'
                      }}
                    />
                  </label>
                  
                  <button 
                    className="btn btn-sm"
                    onClick={() => handleEdit(i)}
                    style={{
                      background: '#fef3c7',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.375rem 0.5rem',
                      color: '#d97706',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = '#fde68a';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = '#fef3c7';
                    }}
                  >
                    <BorderColorIcon fontSize="small" />
                  </button>
                  
                  <button 
                    className="btn btn-sm"
                    onClick={() => handleDelete(i)}
                    style={{
                      background: '#fee2e2',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '0.375rem 0.5rem',
                      color: '#dc2626',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = '#fecaca';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = '#fee2e2';
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoList;