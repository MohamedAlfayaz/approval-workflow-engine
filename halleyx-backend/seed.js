/**
 * Seed Script — Creates sample "Expense Approval" workflow
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Workflow = require('./src/models/Workflow');
const Step = require('./src/models/Step');
const Rule = require('./src/models/Rule');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/halleyx_workflow');
  console.log('Connected to MongoDB');

  // Clean existing data
  await Workflow.deleteMany({});
  await Step.deleteMany({});
  await Rule.deleteMany({});

  // ─── Create Workflow ─────────────────────────────────────────
  const workflow = new Workflow({
    name: 'Expense Approval',
    description: 'Handles expense approval flow based on amount, country, and priority',
    input_schema: {
      amount: { type: 'number', required: true },
      country: { type: 'string', required: true },
      department: { type: 'string', required: false },
      priority: { type: 'string', required: true, allowed_values: ['High', 'Medium', 'Low'] }
    }
  });
  await workflow.save();

  // ─── Create Steps ────────────────────────────────────────────
  const managerApproval = new Step({
    workflow_id: workflow._id,
    name: 'Manager Approval',
    step_type: 'approval',
    order: 1,
    metadata: { assignee_email: 'manager@example.com', instructions: 'Approve or reject expense request' }
  });

  const financeNotification = new Step({
    workflow_id: workflow._id,
    name: 'Finance Notification',
    step_type: 'notification',
    order: 2,
    metadata: { notification_channel: 'email', template: 'High priority expense approved. Notify finance team.' }
  });

  const ceoApproval = new Step({
    workflow_id: workflow._id,
    name: 'CEO Approval',
    step_type: 'approval',
    order: 3,
    metadata: { assignee_email: 'ceo@example.com', instructions: 'Final approval for large expenses' }
  });

  const taskRejection = new Step({
    workflow_id: workflow._id,
    name: 'Task Rejection',
    step_type: 'task',
    order: 4,
    metadata: { action: 'reject', reason: 'Criteria not met' }
  });

  await managerApproval.save();
  await financeNotification.save();
  await ceoApproval.save();
  await taskRejection.save();

  // Set start step
  workflow.start_step_id = managerApproval._id;
  await workflow.save();

  // ─── Create Rules for Manager Approval ───────────────────────
  await new Rule({
    step_id: managerApproval._id,
    condition: "amount > 100 && country == 'US' && priority == 'High'",
    next_step_id: financeNotification._id,
    priority: 1
  }).save();

  await new Rule({
    step_id: managerApproval._id,
    condition: "amount <= 100 || department == 'HR'",
    next_step_id: ceoApproval._id,
    priority: 2
  }).save();

  await new Rule({
    step_id: managerApproval._id,
    condition: "priority == 'Low' && country != 'US'",
    next_step_id: taskRejection._id,
    priority: 3
  }).save();

  await new Rule({
    step_id: managerApproval._id,
    condition: 'DEFAULT',
    next_step_id: taskRejection._id,
    priority: 4
  }).save();

  // ─── Rules for Finance Notification ──────────────────────────
  await new Rule({
    step_id: financeNotification._id,
    condition: 'DEFAULT',
    next_step_id: null, // end workflow
    priority: 1
  }).save();

  // ─── Rules for CEO Approval ───────────────────────────────────
  await new Rule({
    step_id: ceoApproval._id,
    condition: 'DEFAULT',
    next_step_id: null, // end workflow
    priority: 1
  }).save();

  // ─── Rules for Task Rejection ─────────────────────────────────
  await new Rule({
    step_id: taskRejection._id,
    condition: 'DEFAULT',
    next_step_id: null, // end workflow
    priority: 1
  }).save();

  console.log('\n✅ Seed complete!');
  console.log(`Workflow ID: ${workflow._id}`);
  console.log(`Start Step:  ${managerApproval._id} (Manager Approval)`);
  console.log('\nSample execution input:');
  console.log(JSON.stringify({ amount: 250, country: 'US', department: 'Finance', priority: 'High' }, null, 2));

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
