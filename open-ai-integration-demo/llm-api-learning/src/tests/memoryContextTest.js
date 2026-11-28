
import assert from "node:assert/strict";

import {
  buildMemoryContext
} from "../services/conversationMemoryService.js";

const conversation = {
  summary: "The user is Swamy and is learning JavaScript.",
  summaryThrough: 2,

  messages: [
    { role: "user", content: "My name is Swamy." },
    { role: "assistant", content: "Hello Swamy." },
    { role: "user", content: "I am learning JavaScript." },
    { role: "assistant", content: "That's great!" },
    { role: "user", content: "Explain Node.js." }
  ]
};

const context = buildMemoryContext({
  conversation,
  systemPrompt: "You are a programming tutor."
});

// Test system prompt
assert.equal(context[0].role, "system");

// Test summary inclusion
assert.ok(
  context[0].content.includes("The user is Swamy")
);

// Test only unsummarized messages are included
assert.equal(context.length, 4);

// Test latest message
assert.equal(
  context.at(-1).content,
  "Explain Node.js."
);

console.log("PASS: System prompt");
console.log("PASS: Summary inclusion");
console.log("PASS: Recent message selection");
console.log("PASS: Latest message preservation");

console.log("\nAll memory context tests passed!");
