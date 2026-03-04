const Rule = require("../models/Rule");
const Step = require("../models/Step");
const { validateCondition } = require("../services/ruleEngine");

// ─────────────────────────────
// POST /steps/:step_id/rules
// ─────────────────────────────
exports.addRule = async (req, res) => {

  try {

    const { step_id } = req.params;
    const { condition, next_step_id, priority } = req.body;

    const step = await Step.findById(step_id);

    if (!step) {
      return res.status(404).json({
        error: "Step not found"
      });
    }

    if (!condition) {
      return res.status(400).json({
        error: "condition is required"
      });
    }

    if (priority === undefined) {
      return res.status(400).json({
        error: "priority is required"
      });
    }

    const { valid, error } =
      validateCondition(condition);

    if (!valid) {
      return res.status(400).json({
        error: `Invalid condition: ${error}`
      });
    }

    const rule = new Rule({
      step_id: step_id,
      condition,
      next_step_id: next_step_id || null,
      priority
    });

    await rule.save();

    res.status(201).json(rule);

  } catch (err) {

    console.error("Add Rule Error:", err);

    res.status(500).json({
      error: err.message
    });

  }

};

// ─────────────────────────────
// GET /steps/:step_id/rules
// ─────────────────────────────
exports.listRules = async (req, res) => {

  try {

    const rules = await Rule
      .find({ step_id: req.params.step_id })
      .sort({ priority: 1 });

    res.json(rules);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};

// ─────────────────────────────
// PUT /rules/:id
// ─────────────────────────────
exports.updateRule = async (req, res) => {

  try {

    const rule = await Rule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        error: "Rule not found"
      });
    }

    const { condition, next_step_id, priority } = req.body;

    if (condition) {

      const { valid, error } =
        validateCondition(condition);

      if (!valid) {
        return res.status(400).json({
          error: `Invalid condition: ${error}`
        });
      }

      rule.condition = condition;
    }

    if (next_step_id !== undefined) {
      rule.next_step_id = next_step_id;
    }

    if (priority !== undefined) {
      rule.priority = priority;
    }

    await rule.save();

    res.json(rule);

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};

// ─────────────────────────────
// DELETE /rules/:id
// ─────────────────────────────
exports.deleteRule = async (req, res) => {

  try {

    const rule = await Rule.findById(req.params.id);

    if (!rule) {
      return res.status(404).json({
        error: "Rule not found"
      });
    }

    await Rule.findByIdAndDelete(req.params.id);

    res.json({
      message: "Rule deleted successfully"
    });

  } catch (err) {

    res.status(500).json({
      error: err.message
    });

  }

};