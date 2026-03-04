const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const stepLogSchema = new mongoose.Schema(
  {
    step_id: {
      type: String,
      required: true,
    },

    step_name: {
      type: String,
      required: true,
    },

    step_type: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "failed", "skipped"],
      required: true,
    },

    evaluated_rules: [
      {
        rule: String,
        result: Boolean,
      },
    ],

    selected_next_step: {
      type: String,
      default: null,
    },

    approver_id: {
      type: String,
      default: null,
    },

    error_message: {
      type: String,
      default: null,
    },

    started_at: {
      type: Date,
      default: Date.now,
    },

    ended_at: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const executionSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: uuidv4,
    },

    workflow_id: {
      type: String,
      required: true,
      ref: "Workflow",
      index: true,
    },

    workflow_name: {
      type: String,
      required: true,
    },

    workflow_version: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "failed", "canceled"],
      default: "pending",
      index: true,
    },

    input_data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    /*
    Runtime mutable data
    */
    context: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    logs: {
      type: [stepLogSchema],
      default: [],
    },

    current_step_id: {
      type: String,
      default: null,
      index: true,
    },

    retries: {
      type: Number,
      default: 0,
    },

    triggered_by: {
      type: String,
      default: "system",
    },

    started_at: {
      type: Date,
      default: null,
    },

    ended_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

executionSchema.virtual("duration_seconds").get(function () {
  if (!this.started_at || !this.ended_at) return null;
  return Math.floor((this.ended_at - this.started_at) / 1000);
});

executionSchema.set("toJSON", { virtuals: true });
executionSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Execution", executionSchema);