import {RouterProvider} from 'react-router-dom';
import {router} from "./routes/router.tsx";
import {AuthProvider} from "@/hooks/auth/AuthProvider.tsx";
import {Toaster} from "@/components/ui/sonner";
import {TooltipProvider} from "@/components/ui/tooltip.tsx";

const App = () => {
  return (
    <TooltipProvider>
      <AuthProvider>
        <RouterProvider router={router}/>
        <Toaster richColors position="bottom-center"/>
      </AuthProvider>
    </TooltipProvider>
  );
};

export default App;
