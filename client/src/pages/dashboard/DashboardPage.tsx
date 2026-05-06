import {useState} from 'react';
import {useGetStats} from '@/hooks/api/stats-api';
import StatCard from '@/components/dashboard/dashboard';
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group';
import {
  Loader2,
  Clock,
  BadgeCheck,
  Check,
  Layers,
} from 'lucide-react';
import {Period} from "@/models/stats.models.ts";

export default function DashboardPage() {
  const [period, setPeriod] = useState<Period>('all');
  const {data, isLoading} = useGetStats(period);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Uma visão geral do fluxo de propostas.
          </p>
        </div>
        <ToggleGroup
          type="single"
          value={period}
          onValueChange={(value: Period) => value && setPeriod(value)}
          className="w-full sm:w-auto"
        >
          <ToggleGroupItem value="today" className="flex-1 sm:flex-none">Hoje</ToggleGroupItem>
          <ToggleGroupItem value="week" className="flex-1 sm:flex-none">7 dias</ToggleGroupItem>
          <ToggleGroupItem value="month" className="flex-1 sm:flex-none">30 dias</ToggleGroupItem>
          <ToggleGroupItem value="all" className="flex-1 sm:flex-none">Tudo</ToggleGroupItem>
        </ToggleGroup>
      </div>
      
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total" value={data?.stats.total} icon={Layers} isLoading={isLoading}/>
        <StatCard title="Pendentes" value={data?.stats.pending} icon={Clock} isLoading={isLoading}/>
        <StatCard title="Em processamento" value={data?.stats.processing} icon={Loader2} isLoading={isLoading}/>
        <StatCard title="Proposta criada" value={data?.stats.created_quotation} icon={Check}
                  isLoading={isLoading}/>
        <StatCard title="Aceite digital" value={data?.stats.accepted} icon={BadgeCheck} isLoading={isLoading}/>
      </div>
    </div>
  );
}
