const Workflow = require('../models/Workflow');
const Step = require('../models/Step');
const Rule = require('../models/Rule');

// POST /workflows
exports.createWorkflow = async (req, res) => {
  try {
    const { name, description, input_schema } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });

    const workflow = new Workflow({ name, description, input_schema });
    await workflow.save();
    res.status(201).json(workflow);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /workflows
exports.listWorkflows = async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const status = req.query.status;

    const query = {};

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    if (status === "active") {
      query.is_active = true;
    }

    if (status === "inactive") {
      query.is_active = false;
    }

    const total = await Workflow.countDocuments(query);

    const workflows = await Workflow.find(query)
      .sort({ createdAt: 1 }) // old → new
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // get step counts in one aggregation instead of N queries
    const workflowIds = workflows.map(w => w._id);

    const stepCounts = await Step.aggregate([
      { $match: { workflow_id: { $in: workflowIds } } },
      { $group: { _id: "$workflow_id", count: { $sum: 1 } } }
    ]);

    const stepMap = {};
    stepCounts.forEach(s => {
      stepMap[s._id] = s.count;
    });

    const result = workflows.map(wf => ({
      ...wf,
      step_count: stepMap[wf._id] || 0
    }));

    res.json({
      total,
      page,
      limit,
      data: result
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /workflows/:id
exports.getWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    const steps = await Step.find({ workflow_id: workflow._id }).sort({ order: 1 });
    const stepsWithRules = await Promise.all(steps.map(async (step) => {
      const rules = await Rule.find({ step_id: step._id }).sort({ priority: 1 });
      return { ...step.toObject(), rules };
    }));

    res.json({ ...workflow.toObject(), steps: stepsWithRules });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /workflows/:id
exports.updateWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    const { name, description, input_schema, is_active, start_step_id } = req.body;

    // Increment version on update
    if (name || description || input_schema) {
      workflow.version += 1;
    }
    if (name) workflow.name = name;
    if (description !== undefined) workflow.description = description;
    if (input_schema) workflow.input_schema = input_schema;
    if (is_active !== undefined) workflow.is_active = is_active;
    if (start_step_id !== undefined) workflow.start_step_id = start_step_id;

    await workflow.save();
    res.json(workflow);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /workflows/:id
exports.deleteWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    // Delete related steps and rules
    const steps = await Step.find({ workflow_id: workflow._id });
    for (const step of steps) {
      await Rule.deleteMany({ step_id: step._id });
    }
    await Step.deleteMany({ workflow_id: workflow._id });
    await Workflow.findByIdAndDelete(req.params.id);

    res.json({ message: 'Workflow deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
