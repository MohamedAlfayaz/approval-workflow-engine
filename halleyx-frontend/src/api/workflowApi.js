import axios from 'axios'
const API = axios.create({  
  baseURL: "http://localhost:3000/api" // change if needed
});

// const BASE_URL = "http://localhost:3000/api"; // change if needed

async function request(url, options = {}) {
  const res = await fetch(`${API.defaults.baseURL}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || "API Error");
  }

  return res.json();
}

// ─────────────────────────────
// WORKFLOWS
// ─────────────────────────────
export const createWorkflow = (data) =>
  request("/workflows", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listWorkflows = async () => {
  const res = await request("/workflows");
  return res.data;  // return ONLY array
};

export const getWorkflow = (id) =>
  request(`/workflows/${id}`);

export const updateWorkflow = (id, data) =>
  request(`/workflows/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteWorkflow = (id) =>
  request(`/workflows/${id}`, {
    method: "DELETE",
  });

// ─────────────────────────────
// STEPS
// ─────────────────────────────
export const addStep = (workflowId, data) =>
  request(`/workflows/${workflowId}/steps`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listSteps = (workflowId) =>
  request(`/workflows/${workflowId}/steps`);

export const updateStep = (id, data) =>
  request(`/steps/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteStep = (id) =>
  request(`/steps/${id}`, {
    method: "DELETE",
  });

// ─────────────────────────────
// RULES
// ─────────────────────────────
export const addRule = (stepId, data) =>
  request(`/steps/${stepId}/rules`, {
    method: "POST",
    body: JSON.stringify(data),
  });

export const listRules = (stepId) =>
  request(`/steps/${stepId}/rules`);

export const updateRule = (id, data) =>
  request(`/rules/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteRule = (id) =>
  request(`/rules/${id}`, {
    method: "DELETE",
  });

// ─────────────────────────────
// EXECUTION
// ─────────────────────────────
// Start execution
export const startExecution = async (workflowId, data) => {
  const res = await API.post(
    `/workflows/${workflowId}/execute`,
    {
      data: data,            // important
      triggered_by: "user",  // optional
    }
  );

  return res.data;
};

// Get execution
export const getExecution = async (id) => {
  const res = await API.get(`/executions/${id}`);
  return res.data;
};

// Approve step
export const approveExecution = async (id, approverId) => {
  const res = await API.post(
    `/executions/${id}/approve`,
    { approver_id: approverId }
  );
  return res.data;
};

// Cancel execution
export const cancelExecution = async (id) => {
  const res = await API.post(`/executions/${id}/cancel`);
  return res.data;
};

// Retry execution
export const retryExecution = async (id) => {
  const res = await API.post(`/executions/${id}/retry`);
  return res.data;
};

export const listExecutions = async (page = 1) => {
  const res = await API.get(`/executions?page=${page}&limit=10`);
  return res.data;
};

export const deleteExecution = async (id) => {
  const res = await API.delete(`/executions/${id}`);
  return res.data;
};