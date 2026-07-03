'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

export type Task = {
  id: string;
  team_id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  category?: string;
  tags?: string[];
  due_date?: string;
  assignee_id?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
};

type TaskContextType = {
  tasks: Task[];
  deletedTasks: Task[];
  completedTasks: Task[];
  loading: boolean;
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (id: string, status: Task['status']) => Promise<void>;
  loadTasks: (teamId: string) => Promise<void>;
  restoreTask: (id: string) => Promise<void>;
};

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children, teamId }: { children: ReactNode; teamId: string }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [deletedTasks, setDeletedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTasks = async (tid: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('team_id', tid)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (teamId) {
      loadTasks(teamId);
    }
  }, [teamId]);

  const addTask = async (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([task])
        .select()
        .single();

      if (error) throw error;
      setTasks([data, ...tasks]);
    } catch (err) {
      console.error('Failed to add task:', err);
      throw err;
    }
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      setTasks(tasks.map(t => (t.id === id ? { ...t, ...updates } : t)));
    } catch (err) {
      console.error('Failed to update task:', err);
      throw err;
    }
  };

  const moveTask = async (id: string, status: Task['status']) => {
    await updateTask(id, { status });
  };

  const deleteTask = async (id: string) => {
    try {
      const taskToDelete = tasks.find(t => t.id === id);
      if (!taskToDelete) return;

      setTasks(tasks.filter(t => t.id !== id));
      setDeletedTasks([taskToDelete, ...deletedTasks]);
    } catch (err) {
      console.error('Failed to delete task:', err);
      throw err;
    }
  };

  const restoreTask = async (id: string) => {
    try {
      const taskToRestore = deletedTasks.find(t => t.id === id);
      if (!taskToRestore) return;

      setDeletedTasks(deletedTasks.filter(t => t.id !== id));
      setTasks([taskToRestore, ...tasks]);
    } catch (err) {
      console.error('Failed to restore task:', err);
      throw err;
    }
  };

  const completedTasks = tasks.filter(t => t.status === 'done');

  return (
    <TaskContext.Provider value={{ tasks, deletedTasks, completedTasks, loading, addTask, updateTask, deleteTask, moveTask, loadTasks, restoreTask }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTask() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within TaskProvider');
  }
  return context;
}
