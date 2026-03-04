const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const ruleSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },

    step_id: {
      type: String,
      required: true,
      ref: "Step",
      index: true,
    },

    condition: {
      type: String,
      required: true,
    },

    next_step_id: {
      type: String,
      default: null,
    },

    priority: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

/*
Only one rule per priority per step
*/
ruleSchema.index({ step_id: 1, priority: 1 }, { unique: true });

/*
Only one DEFAULT rule per step
*/
ruleSchema.index(
  { step_id: 1, condition: 1 },
  {
    unique: true,
    partialFilterExpression: { condition: "DEFAULT" },
  }
);

module.exports = mongoose.model("Rule", ruleSchema);