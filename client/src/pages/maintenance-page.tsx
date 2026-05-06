import { Link } from 'react-router-dom';
import { LucideWrench } from 'lucide-react';

export default function MaintenancePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground text-center px-6">
      <LucideWrench className="text-6xl mb-4 text-sidebar-primary animate-pulse" />
      <h1 className="text-6xl font-bold mb-4">
        Manutenção em andamento
      </h1>
      <p className="text-2xl mb-6 text-foreground/90">
        Estamos realizando melhorias no sistema. Em breve, estaremos de volta!
      </p>
      <p className="text-lg mb-8 text-foreground/70">
        Pedimos desculpas pelo inconveniente. Tente novamente em alguns minutos.
      </p>
      <Link
        to="/"
        className="bg-sidebar-primary font-semibold py-2 px-6 rounded-full text-xl hover:bg-red-600 transition duration-300 transform hover:scale-105"
      >
        Voltar para a página inicial
      </Link>
    </div>
  );
}
