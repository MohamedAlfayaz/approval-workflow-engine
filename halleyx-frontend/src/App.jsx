import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import WorkflowList from "./pages/WorkflowList";
import WorkflowEditor from "./pages/WorkflowEditor";
import WorkflowExecute from "./pages/WorkflowExecute";
import AuditLog from "./pages/AuditLog";
import ExecutionDetail from "./components/ExecutionDetail";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Workflow Engine</h1>

        <nav className="space-x-6">
          <Link to="/workflows" className="text-gray-700 hover:text-blue-600">
            Workflows
          </Link>
          <Link to="/audit" className="text-gray-700 hover:text-blue-600">
            Audit Logs
          </Link>
        </nav>
      </header>

      {/* Page Content */}
      <main className="p-3">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/workflows" />} />

        {/* Workflow List */}
        <Route
          path="/workflows"
          element={
            <Layout>
              <WorkflowList />
            </Layout>
          }
        />

        {/* Create Workflow */}
        <Route
          path="/workflows/new"
          element={
            <Layout>
              <WorkflowEditor />
            </Layout>
          }
        />

        {/* Edit Workflow */}
        <Route
          path="/workflows/:id"
          element={
            <Layout>
              <WorkflowEditor />
            </Layout>
          }
        />

        {/* Execute Workflow */}
        <Route
          path="/workflows/:id/execute"
          element={
            <Layout>
              <WorkflowExecute />
            </Layout>
          }
        />

        {/* Audit Logs */}
        <Route
          path="/audit"
          element={
            <Layout>
              <AuditLog />
            </Layout>
          }
        />


        <Route path="/executions/:id" element={
          <Layout>
            <ExecutionDetail />
          </Layout>} />
      </Routes>
    </Router>
  );
}