
import assert from "node:assert/strict";

import {
  estimateTokens,
  buildConversationContext
} from "../services/contextService.js";

// Test 1: Token estimation
const estimated = estimateTokens("Hello world");

assert.equal(estimated, 3);

console.log("PASS: Token estimation");

// Test 2: System prompt is preserved
const systemTest = buildConversationContext({
  messages: [
    { role: "user", content: "Hello" }
  ],
  systemPrompt: "You are a coding assistant."
});

assert.equal(systemTest.messages[0].role, "system");
assert.equal(
  systemTest.messages[0].content,
  "You are a coding assistant."
);

console.log("PASS: System prompt preservation");

// Test 3: Latest messages are prioritized
const messages = [
  { role: "user", content: "Old message 1" },
  { role: "assistant", content: "Old answer 1" },
  { role: "user", content: "Recent question" },
  { role: "assistant", content: "Recent answer" },
  { role: "user", content: "Latest question" }
];

const result = buildConversationContext({
  messages,
  systemPrompt: "You are helpful.",
  maxContextTokens: 100,
  reservedOutputTokens: 10,
  safetyMargin: 5
});

const included = result.messages.slice(1);

assert.equal(
  included.at(-1).content,
  "Latest question"
);

assert.ok(result.usage.includedMessages > 0);

console.log("PASS: Latest message preservation");

// Test 4: Invalid roles are excluded
const invalidRoleTest = buildConversationContext({
  messages: [
    { role: "system", content: "Untrusted system message" },
    { role: "tool", content: "Tool result" },
    { role: "user", content: "Valid question" }
  ]
});

assert.equal(invalidRoleTest.messages.length, 2);
assert.equal(invalidRoleTest.messages[1].role, "user");

console.log("PASS: Invalid role filtering");

// Test 5: Oversized latest message is rejected
assert.throws(
  () => buildConversationContext({
    messages: [
      { role: "user", content: "A".repeat(1000) }
    ],
    maxContextTokens: 100,
    reservedOutputTokens: 20,
    safetyMargin: 10
  }),
  error => error.statusCode === 413
);

console.log("PASS: Oversized message rejection");

// Test 6: Usage information is returned
assert.ok(result.usage.estimatedInputTokens > 0);
assert.ok(result.usage.availableTokens > 0);
assert.ok(result.usage.maxContextTokens === 100);

console.log("PASS: Context usage reporting");

console.log("\nAll context service tests passed!");
