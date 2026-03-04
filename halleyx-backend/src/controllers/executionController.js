const Execution = require("../models/Execution");

const {
  startExecution,
  approveStep,
  cancelExecution,
  retryExecution
} = require("../services/executionService");


// POST /workflows/:workflow_id/execute
exports.executeWorkflow = async (req, res) => {
  try {

    const { data, triggered_by } = req.body;

    const execution = await startExecution(
      req.params.workflow_id,
      data || {},
      triggered_by || "system"
    );

    res.status(201).json(execution);

  } catch (err) {

    res.status(400).json({
      error: err.message
    });

  }
};


// GET /executions/:id
exports.getExecution = async (req, res) => {

  try {

    const execution = await Execution.findById(req.params.id);

    if (!execution) {
      return res.status(404).json({
        error: "Execution not found"
      });
    }

    res.json(execution);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};


// GET /executions (Audit)
exports.listExecutions = async (req, res) => {

  try {

    const { page = 1, limit = 10, workflow_id, status } = req.query;

    const query = {};

    if (workflow_id) query.workflow_id = workflow_id;
    if (status) query.status = status;

    const total = await Execution.countDocuments(query);

    const executions = await Execution.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ created_at: -1 });

    res.json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: executions
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};


// POST /executions/:id/approve
exports.approveStep = async (req, res) => {

  try {

    const { approver_id } = req.body;

    const execution = await approveStep(
      req.params.id,
      approver_id
    );

    res.json(execution);

  } catch (err) {

    res.status(400).json({
      error: err.message
    });

  }

};


// POST /executions/:id/cancel
exports.cancelExecution = async (req, res) => {

  try {

    const execution = await cancelExecution(
      req.params.id
    );

    res.json(execution);

  } catch (err) {

    res.status(400).json({
      error: err.message
    });

  }

};


// POST /executions/:id/retry
exports.retryExecution = async (req, res) => {

  try {

    const execution = await retryExecution(
      req.params.id
    );

    res.json(execution);

  } catch (err) {

    res.status(400).json({
      error: err.message
    });

  }

};


// DELETE execution
exports.deleteExecution = async (req, res) => {

  try {

    const deleted = await Execution.findByIdAndDelete(
      req.params.id
    );

    if (!deleted) {
      return res.status(404).json({
        error: "Execution not found"
      });
    }

    res.json({
      message: "Execution deleted successfully"
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};