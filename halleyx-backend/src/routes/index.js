const express = require('express');
const router = express.Router();

const workflowCtrl = require('../controllers/workflowController');
const stepCtrl = require('../controllers/stepController');
const ruleCtrl = require('../controllers/ruleController');
const executionCtrl = require('../controllers/executionController');

// ─── Workflow Routes ────────────────────────────────────────────
router.post('/workflows', workflowCtrl.createWorkflow);
router.get('/workflows', workflowCtrl.listWorkflows);
router.get('/workflows/:id', workflowCtrl.getWorkflow);
router.put('/workflows/:id', workflowCtrl.updateWorkflow);
router.delete('/workflows/:id', workflowCtrl.deleteWorkflow);

// ─── Step Routes ────────────────────────────────────────────────
router.post('/workflows/:workflow_id/steps', stepCtrl.addStep);
router.get('/workflows/:workflow_id/steps', stepCtrl.listSteps);
router.put('/steps/:id', stepCtrl.updateStep);
router.delete('/steps/:id', stepCtrl.deleteStep);

// ─── Rule Routes ────────────────────────────────────────────────
router.post('/steps/:step_id/rules', ruleCtrl.addRule);
router.get('/steps/:step_id/rules', ruleCtrl.listRules);
router.put('/rules/:id', ruleCtrl.updateRule);
router.delete('/rules/:id', ruleCtrl.deleteRule);

// ─── Execution Routes ───────────────────────────────────────────
router.post('/workflows/:workflow_id/execute', executionCtrl.executeWorkflow);
router.get('/executions', executionCtrl.listExecutions);
router.get('/executions/:id', executionCtrl.getExecution);
router.post('/executions/:id/cancel', executionCtrl.cancelExecution);
router.post('/executions/:id/retry', executionCtrl.retryExecution);
router.post('/executions/:id/approve', executionCtrl.approveStep);
router.delete('/executions/:id', executionCtrl.deleteExecution);

module.exports = router;
