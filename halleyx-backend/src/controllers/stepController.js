const Step = require('../models/Step');
const Rule = require('../models/Rule');
const Workflow = require('../models/Workflow');

// POST /workflows/:workflow_id/steps
exports.addStep = async (req, res) => {
  try {
    const workflow = await Workflow.findById(req.params.workflow_id);
    if (!workflow) return res.status(404).json({ error: 'Workflow not found' });

    const { name, step_type, order, metadata } = req.body;
    if (!name || !step_type) return res.status(400).json({ error: 'name and step_type are required' });
    if (!['task', 'approval', 'notification'].includes(step_type)) {
      return res.status(400).json({ error: 'step_type must be task, approval, or notification' });
    }

    // Auto-assign order if not provided
    const maxOrder = await Step.findOne({ workflow_id: workflow._id }).sort({ order: -1 });
    const stepOrder = order || (maxOrder ? maxOrder.order + 1 : 1);

    const step = new Step({
      workflow_id: workflow._id,
      name,
      step_type,
      order: stepOrder,
      metadata: metadata || {}
    });
    await step.save();

    // Auto-set start_step_id if this is the first step
    if (!workflow.start_step_id) {
      workflow.start_step_id = step._id;
      await workflow.save();
    }

    res.status(201).json(step);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// GET /workflows/:workflow_id/steps
exports.listSteps = async (req, res) => {
  try {
    const steps = await Step.find({ workflow_id: req.params.workflow_id }).sort({ order: 1 });
    res.json(steps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// PUT /steps/:id
exports.updateStep = async (req, res) => {
  try {
    const step = await Step.findById(req.params.id);
    if (!step) return res.status(404).json({ error: 'Step not found' });

    const { name, step_type, order, metadata } = req.body;
    if (name) step.name = name;
    if (step_type) step.step_type = step_type;
    if (order !== undefined) step.order = order;
    if (metadata) step.metadata = metadata;

    await step.save();
    res.json(step);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE /steps/:id
exports.deleteStep = async (req, res) => {
  try {
    const step = await Step.findById(req.params.id);
    if (!step) return res.status(404).json({ error: 'Step not found' });

    await Rule.deleteMany({ step_id: step._id });
    await Step.findByIdAndDelete(req.params.id);

    res.json({ message: 'Step deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
