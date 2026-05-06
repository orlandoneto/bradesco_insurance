import {createBrowserRouter} from "react-router-dom";
import LandingPage from "@/pages/landing-page";
import NotFoundPage from "@/pages/not-found-page";
import MaintenancePage from "@/pages/maintenance-page";
import AppRootPage from "@/pages/app-root-page";
import LoginPage from "@/pages/auth/LoginPage";
import {NotLoggedRoute} from "./not-logged.route";
import {ProtectedRoute} from "./protected.route";
import DashboardPage from "@/pages/dashboard/DashboardPage";
import ListQuotationsPage from "@/pages/quotations/list-quotations-page.tsx";
import NewQuotationPage from "@/pages/quotations/new-quotation-page.tsx";
import LooseQueryPage from "@/pages/quotations/LooseQueryPage.tsx";
import UploadFilePage from "@/pages/upload/upload-file-page.tsx";
import BradescoConfigPage from "@/pages/settings/bradesco-config-page.tsx";


export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage/>,
  },
  {
    path: "/auth/login",
    element: <NotLoggedRoute element={<LoginPage/>}/>,
  },
  {
    path: "/app",
    element: <ProtectedRoute
      element={
        <AppRootPage/>
      }
    />,
    children: [
      {
        index: true,
        path: '/app',
        element: <DashboardPage/>
      },
      {
        path: '/app/quotations',
        element: <ListQuotationsPage/>
      },
      {
        path: '/app/quotations/new',
        element: <NewQuotationPage/>
      },
      {
        path: '/app/upload-file',
        element: <UploadFilePage/>
      },
      {
        path: '/app/configuration',
        element: <BradescoConfigPage/>
      },
      {
        path: '/app/loose-query',
        element: <LooseQueryPage/>
      },
    ]
  },
  {
    path: "maintenance",
    element: <MaintenancePage/>,
  },
  {
    path: "*",
    element: <NotFoundPage/>,
  },
]);