// services/ruleEngine.js

// ─────────────────────────────
// Validate condition syntax
// ─────────────────────────────
function validateCondition(condition) {
  try {

    if (!condition || !condition.trim()) {
      return {
        valid: false,
        error: "Condition cannot be empty"
      };
    }

    const allowed = /^[a-zA-Z0-9_\s><=!&|().'"]+$/;

    if (!allowed.test(condition)) {
      return {
        valid: false,
        error: "Invalid characters in condition"
      };
    }

    return { valid: true };

  } catch (err) {
    return {
      valid: false,
      error: err.message
    };
  }
}

// ─────────────────────────────
// Evaluate single condition
// ─────────────────────────────
function evaluateCondition(condition, data) {

  if (!condition || condition.trim().toUpperCase() === "DEFAULT") {
    return true;
  }

  try {

    let expr = condition;

    expr = expr.replace(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g, (match) => {

      if (["true", "false", "null", "undefined"].includes(match))
        return match;

      if (match in data) {

        const value = data[match];

        if (typeof value === "string")
          return `"${value}"`;

        return value;
      }

      return match;
    });

    const fn = new Function(`return (${expr})`);

    return Boolean(fn());

  } catch (err) {

    throw new Error(
      `Rule evaluation error: ${err.message}`
    );

  }
}

// ─────────────────────────────
// Evaluate rules list
// ─────────────────────────────
function evaluateRules(rules, data) {

  const evaluatedRules = [];
  let matchedRule = null;
  let error = null;

  const sorted = [...rules].sort(
    (a, b) => a.priority - b.priority
  );

  for (const rule of sorted) {

    try {

      const isDefault =
        rule.condition.trim().toUpperCase() === "DEFAULT";

      const result = isDefault
        ? true
        : evaluateCondition(rule.condition, data);

      evaluatedRules.push({
        rule: rule.condition,
        result
      });

      if (result && !matchedRule) {
        matchedRule = rule;
      }

    } catch (err) {

      evaluatedRules.push({
        rule: rule.condition,
        result: false,
        error: err.message
      });

      error = err.message;

    }

  }

  return {
    matchedRule,
    evaluatedRules,
    error
  };
}

module.exports = {
  validateCondition,
  evaluateCondition,
  evaluateRules
};