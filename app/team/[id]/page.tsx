'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { TaskProvider } from '@/lib/contexts/TaskContext';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';

type Team = {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  created_at: string;
};

export default function TeamDashboard() {
  const params = useParams();
  const teamId = params.id as string;
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from('teams')
          .select('*')
          .eq('id', teamId)
          .single();

        if (fetchError) {
          setError('팀을 찾을 수 없습니다.');
          return;
        }

        setTeam(data);
      } catch (err) {
        setError('오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (teamId) {
      fetchTeam();
    }
  }, [teamId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center p-8 bg-white rounded-lg shadow">
          <p className="text-red-600 font-semibold text-lg">{error}</p>
          <p className="text-gray-600 mt-2">팀 ID: {teamId}</p>
          <a href="/" className="mt-4 inline-block text-blue-600 hover:underline">
            홈으로 돌아가기
          </a>
        </div>
      </div>
    );
  }

  return (
    <TaskProvider teamId={teamId}>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              {team?.name || '팀'}
            </h1>
            {team?.description && (
              <p className="text-gray-600 mt-2">{team.description}</p>
            )}
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-8">
          <KanbanBoard teamId={teamId} />

          {/* M2 완료 안내 */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">M2 완료! ✅</h3>
            <p className="text-blue-800">
              할일 추가, 상태 변경, 삭제가 가능한 칸반 보드가 완성되었습니다.
            </p>
          </div>
        </main>
      </div>
    </TaskProvider>
  );
}
