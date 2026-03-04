const Execution = require("../models/Execution");
const Workflow = require("../models/Workflow");
const Step = require("../models/Step");
const Rule = require("../models/Rule");
const { evaluateRules } = require("./ruleEngine");

const MAX_LOOP_ITERATIONS = 50;

async function startExecution(workflowId, inputData, triggeredBy = "system") {
  const workflow = await Workflow.findById(workflowId);

  if (!workflow) throw new Error("Workflow not found");
  if (!workflow.is_active) throw new Error("Workflow not active");
  if (!workflow.start_step_id) throw new Error("Start step not defined");

  const execution = new Execution({
    workflow_id: workflowId,
    workflow_name: workflow.name,
    workflow_version: workflow.version,
    status: "in_progress",
    input_data: inputData,
    context: {},
    current_step_id: workflow.start_step_id,
    triggered_by: triggeredBy,
    started_at: new Date(),
  });

  await execution.save();

  runExecution(execution._id).catch(console.error);

  return execution;
}

async function runExecution(executionId) {
  let execution = await Execution.findById(executionId);
  if (!execution) return;

  const steps = await Step.find({ workflow_id: execution.workflow_id });
  const stepMap = new Map(steps.map(s => [s._id, s]));

  let currentStepId = execution.current_step_id;
  let iterationCount = 0;

  while (currentStepId) {

    if (iterationCount++ >= MAX_LOOP_ITERATIONS) {
      await failExecution(executionId, currentStepId, "Loop guard triggered");
      return;
    }

    const step = stepMap.get(currentStepId);

    if (!step) {
      await failExecution(executionId, currentStepId, "Step not found");
      return;
    }

    // Approval step pauses execution
    if (step.step_type === "approval") {

      await pushLog(executionId, {
        step_id: step._id,
        step_name: step.name,
        step_type: step.step_type,
        status: "in_progress",
        started_at: new Date()
      });

      await Execution.findByIdAndUpdate(executionId, {
        current_step_id: step._id
      });

      return;
    }

    const rules = await Rule.find({ step_id: step._id }).sort({ priority: 1 });

    execution = await Execution.findById(executionId);

    const runtimeData = {
      ...execution.input_data,
      ...execution.context
    };

    const { matchedRule, evaluatedRules, error } =
      evaluateRules(rules, runtimeData);

    if (!matchedRule) {
      await failExecution(executionId, step._id, error || "No matching rule");
      return;
    }

    const nextStepId = matchedRule.next_step_id;

    await pushLog(executionId, {
      step_id: step._id,
      step_name: step.name,
      step_type: step.step_type,
      status: "completed",
      evaluated_rules: evaluatedRules,
      selected_next_step: nextStepId,
      started_at: new Date(),
      ended_at: new Date()
    });

    currentStepId = nextStepId;

    await Execution.findByIdAndUpdate(executionId, {
      current_step_id: nextStepId || null
    });

  }

  await Execution.findByIdAndUpdate(executionId, {
    status: "completed",
    ended_at: new Date()
  });
}

async function approveStep(executionId, approverId) {

  const execution = await Execution.findById(executionId);
  if (!execution) throw new Error("Execution not found");

  const step = await Step.findById(execution.current_step_id);

  if (!step || step.step_type !== "approval")
    throw new Error("Not an approval step");

  const rules = await Rule.find({ step_id: step._id }).sort({ priority: 1 });

  const runtimeData = {
    ...execution.input_data,
    ...execution.context
  };

  const { matchedRule, evaluatedRules, error } =
    evaluateRules(rules, runtimeData);

  if (!matchedRule) {
    await failExecution(executionId, step._id, error || "No matching rule");
    return await Execution.findById(executionId);
  }

  const nextStepId = matchedRule.next_step_id;

  await updateLastLog(executionId, {
    status: "completed",
    evaluated_rules: evaluatedRules,
    selected_next_step: nextStepId,
    approver_id: approverId,
    ended_at: new Date()
  });

  await Execution.findByIdAndUpdate(executionId, {
    current_step_id: nextStepId || null
  });

  if (nextStepId) {
    runExecution(executionId).catch(console.error);
  } else {
    await Execution.findByIdAndUpdate(executionId, {
      status: "completed",
      ended_at: new Date()
    });
  }

  return await Execution.findById(executionId);
}

async function retryExecution(executionId) {

  const execution = await Execution.findById(executionId);
  if (!execution) throw new Error("Execution not found");

  if (execution.status !== "failed")
    throw new Error("Retry allowed only for failed executions");

  execution.status = "in_progress";
  execution.ended_at = null;
  execution.retries += 1;

  const lastFailed = execution.logs[execution.logs.length - 1];
  execution.current_step_id = lastFailed.step_id;

  await execution.save();

  runExecution(executionId).catch(console.error);

  return execution;
}

async function cancelExecution(executionId) {

  const execution = await Execution.findById(executionId);
  if (!execution) throw new Error("Execution not found");

  if (["completed","failed","canceled"].includes(execution.status))
    throw new Error("Execution already finished");

  execution.status = "canceled";
  execution.ended_at = new Date();

  await execution.save();

  return execution;
}

async function failExecution(executionId, stepId, message) {

  const step = await Step.findById(stepId);

  await Execution.findByIdAndUpdate(executionId, {
    status: "failed",
    ended_at: new Date(),
    $push: {
      logs: {
        step_id: stepId,
        step_name: step ? step.name : "Unknown",
        step_type: step ? step.step_type : "task",
        status: "failed",
        error_message: message,
        started_at: new Date(),
        ended_at: new Date()
      }
    }
  });

}

async function pushLog(executionId, log) {

  await Execution.findByIdAndUpdate(executionId, {
    $push: { logs: log }
  });

}

async function updateLastLog(executionId, updates) {

  const execution = await Execution.findById(executionId);

  if (!execution || !execution.logs.length) return;

  Object.assign(execution.logs[execution.logs.length - 1], updates);

  execution.markModified("logs");

  await execution.save();

}

module.exports = {
  startExecution,
  approveStep,
  cancelExecution,
  retryExecution
};