import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {Skeleton} from '@/components/ui/skeleton';
import {
  LucideProps,
} from 'lucide-react';
import React from "react";

// --- Card de Estatística ---
interface StatCardProps {
  title: string;
  value: number | undefined;
  icon: React.ComponentType<LucideProps>;
  isLoading: boolean;
}

export default function StatCard({title, value, icon: Icon, isLoading}: StatCardProps) {
  return (
    <Card className={`shadow-sm`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 opacity-70"/>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-1/2"/>
        ) : (
          <div className="text-2xl font-bold">{value ?? 0}</div>
        )}
      </CardContent>
    </Card>
  );
}
