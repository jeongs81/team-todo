'use client';

import { useTask, type Task } from '@/lib/contexts/TaskContext';
import { useState } from 'react';

export function KanbanBoard({ teamId }: { teamId: string }) {
  const { tasks, deletedTasks, completedTasks, addTask, moveTask, deleteTask, restoreTask } = useTask();
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  const todoTasks = tasks.filter(t => t.status === 'todo');
  const doingTasks = tasks.filter(t => t.status === 'in_progress');
  const doneTasks = tasks.filter(t => t.status === 'done');

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      setLoading(true);
      setError(null);
      await addTask({
        title: newTitle,
        status: 'todo',
        team_id: teamId,
        created_by: '00000000-0000-0000-0000-000000000001',
      });
      setNewTitle('');
    } catch (err: any) {
      const errorMsg = err?.message || JSON.stringify(err);
      setError(`할일 추가 실패: ${errorMsg}`);
      console.error('Failed to add task:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMoveTask = async (taskId: string, newStatus: Task['status']) => {
    try {
      await moveTask(taskId, newStatus);
    } catch (err) {
      console.error('Failed to move task:', err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleRestoreTask = async (taskId: string) => {
    try {
      await restoreTask(taskId);
    } catch (err) {
      console.error('Failed to restore task:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* 할일 추가 폼 */}
      <form onSubmit={handleAddTask} className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="새로운 할일을 입력하세요..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !newTitle.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
          >
            {loading ? '추가 중...' : '추가'}
          </button>
        </div>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </form>

      {/* 칸반 보드 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* TODO 컬럼 */}
        <div className="bg-gray-100 rounded-lg p-4">
          <h2 className="font-bold text-lg mb-4 text-gray-800">
            할 일 ({todoTasks.length})
          </h2>
          <div className="space-y-2">
            {todoTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onMove={handleMoveTask}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        </div>

        {/* DOING 컬럼 */}
        <div className="bg-yellow-100 rounded-lg p-4">
          <h2 className="font-bold text-lg mb-4 text-gray-800">
            진행 중 ({doingTasks.length})
          </h2>
          <div className="space-y-2">
            {doingTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onMove={handleMoveTask}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        </div>

        {/* DONE 컬럼 */}
        <div className="bg-green-100 rounded-lg p-4">
          <h2 className="font-bold text-lg mb-4 text-gray-800">
            완료 ({doneTasks.length})
          </h2>
          <div className="space-y-2">
            {doneTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onMove={handleMoveTask}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 지난 성취 (완료된 할일) */}
      {completedTasks.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="w-full text-left font-bold text-lg mb-4 text-gray-800 hover:text-blue-600 flex items-center gap-2"
          >
            <span>{showCompleted ? '▼' : '▶'}</span>
            🎉 지난 성취 ({completedTasks.length})
          </button>
          {showCompleted && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {completedTasks.map(task => (
                <div
                  key={task.id}
                  className="bg-green-50 border border-green-200 rounded-lg p-3"
                >
                  <p className="font-semibold text-gray-800 mb-2 line-through text-gray-500">
                    {task.title}
                  </p>
                  <p className="text-xs text-gray-600">
                    {task.completed_at ? new Date(task.completed_at).toLocaleDateString('ko-KR') : '완료됨'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 휴지통 (삭제된 할일) */}
      {deletedTasks.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <button
            onClick={() => setShowDeleted(!showDeleted)}
            className="w-full text-left font-bold text-lg mb-4 text-gray-800 hover:text-red-600 flex items-center gap-2"
          >
            <span>{showDeleted ? '▼' : '▶'}</span>
            🗑️ 휴지통 ({deletedTasks.length})
          </button>
          {showDeleted && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {deletedTasks.map(task => (
                <div
                  key={task.id}
                  className="bg-gray-100 border border-gray-300 rounded-lg p-3"
                >
                  <p className="font-semibold text-gray-500 mb-2 line-through">
                    {task.title}
                  </p>
                  <button
                    onClick={() => handleRestoreTask(task.id)}
                    className="w-full text-xs px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    복원하기
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TaskCard({
  task,
  onMove,
  onDelete,
}: {
  task: Task;
  onMove: (taskId: string, status: Task['status']) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  const handleMove = async (newStatus: Task['status']) => {
    setLoading(true);
    try {
      await onMove(task.id, newStatus);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await onDelete(task.id);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <h3 className="font-semibold text-gray-800 mb-3 break-words">{task.title}</h3>

      <div className="flex gap-1 flex-wrap">
        {task.status !== 'todo' && (
          <button
            onClick={() => handleMove('todo')}
            disabled={loading}
            className="text-xs px-2 py-1 bg-gray-300 text-gray-800 rounded hover:bg-gray-400 disabled:opacity-50"
          >
            ← 할일
          </button>
        )}
        {task.status !== 'in_progress' && (
          <button
            onClick={() => handleMove('in_progress')}
            disabled={loading}
            className="text-xs px-2 py-1 bg-yellow-400 text-gray-800 rounded hover:bg-yellow-500 disabled:opacity-50"
          >
            → 진행중
          </button>
        )}
        {task.status !== 'done' && (
          <button
            onClick={() => handleMove('done')}
            disabled={loading}
            className="text-xs px-2 py-1 bg-green-400 text-gray-800 rounded hover:bg-green-500 disabled:opacity-50"
          >
            ✓ 완료
          </button>
        )}
      </div>

      <button
        onClick={handleDelete}
        disabled={loading}
        className="mt-2 w-full text-xs px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50"
      >
        삭제
      </button>
    </div>
  );
}
