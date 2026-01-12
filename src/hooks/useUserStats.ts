import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface UserStats {
  decisions_made: number;
  decisions_this_week: number;
  energy_level: number;
  energy_yesterday: number;
  wellness_score: number;
  money_saved: number;
}

export function useUserStats() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
    };
    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user?.id ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const incrementDecisions = async (count: number = 1) => {
    if (!userId) return;

    const { data: current } = await supabase
      .from('user_stats')
      .select('decisions_made, decisions_this_week')
      .eq('user_id', userId)
      .maybeSingle();

    if (current) {
      await supabase
        .from('user_stats')
        .update({
          decisions_made: current.decisions_made + count,
          decisions_this_week: current.decisions_this_week + count,
        })
        .eq('user_id', userId);
    }
  };

  const updateEnergyLevel = async (level: number) => {
    if (!userId) return;

    const { data: current } = await supabase
      .from('user_stats')
      .select('energy_level')
      .eq('user_id', userId)
      .maybeSingle();

    await supabase
      .from('user_stats')
      .update({
        energy_level: Math.max(0, Math.min(100, level)),
        energy_yesterday: current?.energy_level ?? 50,
      })
      .eq('user_id', userId);
  };

  const updateWellnessScore = async (score: number) => {
    if (!userId) return;

    await supabase
      .from('user_stats')
      .update({ wellness_score: Math.max(0, Math.min(100, score)) })
      .eq('user_id', userId);
  };

  const addMoneySaved = async (amount: number) => {
    if (!userId) return;

    const { data: current } = await supabase
      .from('user_stats')
      .select('money_saved')
      .eq('user_id', userId)
      .maybeSingle();

    if (current) {
      await supabase
        .from('user_stats')
        .update({ money_saved: Number(current.money_saved) + amount })
        .eq('user_id', userId);
    }
  };

  return {
    incrementDecisions,
    updateEnergyLevel,
    updateWellnessScore,
    addMoneySaved,
  };
}
