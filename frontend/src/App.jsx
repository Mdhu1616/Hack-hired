import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDescription from "./components/Jobs/JobDescription";
import SignUp from "./components/Auth/Signup";
import Login from "./components/Auth/Login";
import Profiles from "./pages/Profiles";
import Browse from "./components/Home/Browse";
import Bookmark from "./components/Jobs/Bookmark";

import Companies from "./components/Admin/Companies";
import CompanyCreate from "./components/Admin/CompanyCreate";
import CompanySetup from "./components/Admin/CompanySetup";
import AdminJobs from "./components/Admin/AdminJobs";
import PostJob from "./components/Admin/PostJob";
import Applicants from "./components/Admin/Applicants";
import JobSetup from "./components/Admin/JobSetup";

import ProtectedRoute from "./components/Admin/ProtectedRoute";
import QuizSelector from "./components/Quiz/QuizSelector";
import QuizQuestion from "./components/Quiz/QuizQuestion";
import QuizResults from "./components/Quiz/QuizResults";
import "./App.css";

function App() {
  const router = createBrowserRouter(
    [
      { path: "/", element: <Home /> },
    { path: "/jobs", element: <Jobs /> },
    { path: "/quiz", element: <QuizSelector /> },
    { path: "/quiz/results", element: <QuizResults /> },
      { path: "/quiz/:topic", element: <QuizQuestion /> },
      { path: "/signup", element: <SignUp /> },
      { path: "/login", element: <Login /> },
      { path: "/profile", element: <Profiles /> },
      { path: "/browse", element: <Browse /> },
      { path: "/bookmark", element: <Bookmark /> },
      { path: "/description/:id", element: <JobDescription /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/admin/companies", element: <Companies /> },
          { path: "/admin/companies/create", element: <CompanyCreate /> },
          { path: "/admin/companies/:id", element: <CompanySetup /> },
          { path: "/admin/jobs", element: <AdminJobs /> },
          { path: "/admin/jobs/create", element: <PostJob /> },
          { path: "/admin/jobs/:id", element: <JobSetup /> },
          { path: "/admin/jobs/:id/applicants", element: <Applicants /> },
        ],
      },
    ],
    // Opt-in to React Router v7 future flags to silence deprecation warnings
    { future: { v7_startTransition: true, v7_relativeSplatPath: true } }
  );

  return <RouterProvider router={router} />;
}

export default App;
