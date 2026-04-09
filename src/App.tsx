import { Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthLogin_Register";
import MainLayout from "./layout/mainLayout";
import Users from "./pages/User";
import Userdetails from "./pages/User_details";
import Subjects from "./pages/Subject";
import ClassPage from "./pages/Class";
import ClassDetails from "./pages/class_Details";
import Studentpage from "./pages/students";
import StudentDetails from "./pages/students_details";
import CreateTemplate from "./pages/Template/createTemaplate";
import NurseryTemplate from "./pages/Template/nurseryTemplate";
import CreateSecondaryResults from "./pages/CreateSecondaryResults";
import MidtermTemplate from "./pages/Template/midtermTemplate";
import TemplatePage from "./pages/Template/Template";
import CreateResults from "./pages/createResults";
import EditNurseryTemplate from "./pages/Template/editTemplateNusery";
import EditMidtermTemplate from "./pages/Template/editTemplateMidterm";
import ProtectedRoutes from "./lib/protectedRoute";
import ResultDetails from "./pages/Results-details";
import Parents from "./pages/Parents";
import TeacherDashboard from "./pages/TeachersDashboard";
import CustomTemplate from "./pages/Template/customTemplate";
import ProfilePage from "./pages/profile";
import AssignTemplate from "./pages/Template/AssignTemplate";
import AdminDashboard from "./pages/adminDashboard";
import PrimaryTemplate from "./pages/Template/primaryTemplate";
import EditPrimaryTemplate from "./pages/Template/edit TemplatePrimary";
import SuperAdminDashboard from "./pages/superAdminDashboard";
import AIGenerationPage from "./pages/AIGeneration";
import SecondaryTemplate from "./pages/Template/CreateSecondaryTemplate";
import SessionManagement from "./pages/SessionManagement";
import ViewSecondaryResult from "./pages/ViewSecondaryResult";
import EditSecondaryTemplate from "./pages/Template/EditSecondaryTemplate";
import EditSecondaryResult from "./pages/EditSecondaryResult";
import EditResults from "./pages/EditResults";
function App() {
  return (
    <main>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route element={<ProtectedRoutes />}>
          {/* Super Admin Routes */}
          <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />

          {/* Regular Layout Routes */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<div>Home Page</div>} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="teacher-dashboard" element={<TeacherDashboard />} />
            <Route path="parent-dashboard" element={<TeacherDashboard />} />
            <Route path="Profile/:id" element={<ProfilePage />} />
            <Route path="Users" element={<Users />} />
            <Route path="Users/:id" element={<Userdetails />} />
            <Route path="Parents" element={<Parents />} />
            <Route path="Parents/:id" element={<Userdetails />} />
            {/* <Route path="Teachers" element={<Users />} /> */}
            <Route path="Subjects" element={<Subjects />} />
            <Route path="Classes" element={<ClassPage />} />
            <Route path="Classes/:id" element={<ClassDetails />} />
            <Route path="Classes/template/:id" element={<AssignTemplate />} />
            <Route path="Students" element={<Studentpage />} />
            <Route path="Students/:id" element={<StudentDetails />} />
            <Route path="AIGeneration" element={<AIGenerationPage />} />
            <Route path="CreateTemplate" element={<CreateTemplate />} />
            <Route path="Template" element={<TemplatePage />} />
            <Route path="Template/edit/:id" element={<EditNurseryTemplate />} />
            <Route path="SessionManagement" element={<SessionManagement />} />
            <Route
              path="Students/:id/report_card/:resultId"
              element={<ResultDetails />}
            />
            <Route
              path="Students/:id/report_card/:resultId/Template/:templateId"
              element={<ViewSecondaryResult/>}
            />
            <Route
              path="Template/Midedit/:id"
              element={<EditMidtermTemplate />}
            />
            <Route
              path="Template/customEdit/:id"
              element={<CustomTemplate />}
            />
            <Route
              path="templates/create/nursery"
              element={<NurseryTemplate />}
            />
            <Route
              path="templates/create/secondary"
              element={<SecondaryTemplate />}
            />
            <Route
              path="templates/create/custom"
              element={<CustomTemplate />}
            />
            <Route
              path="templates/create/midterm"
              element={<MidtermTemplate />}
            />
            <Route
              path="templates/create/primary"
              element={<PrimaryTemplate />}
            />
            <Route
              path="Template/primaryEdit/:id"
              element={<EditPrimaryTemplate />}
            />
            <Route
              path="Students/:id/create-result"
              element={<CreateResults />}
            />
            <Route path="Students/:id/:classId/create-secondary-result" element={<CreateSecondaryResults />} />
            <Route path="edit-secondary-result/:id" element={<EditSecondaryResult />} />
            <Route path="Students/edit-results/:resultId/:studentId" element={<EditResults />} />
            <Route path="secondary-template-edit/:templateId" element={<EditSecondaryTemplate />} />
          </Route>
        </Route>
      </Routes>
    </main>
  );
}

export default App;
//
