// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-ailabs.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// One AI lab per lesson, keyed "stopId/lessonId". Each lab is a concrete way to do the
// lesson's work with an AI assistant or coding agent, and a check the learner runs themselves.
// mode: coach (AI asks, you answer) · spar (you build, AI critiques) · build (AI builds from your
// spec, you verify) · adversary (AI plants problems, you find them).
(function () {
  const L = {};
  const lab = (k, mode, title, steps, prompt, check) => { L[k] = { mode, title, steps, prompt, check }; };

  // ------------------------------------------------------------ 0 orientation
  lab('orientation/illusion', 'coach', __(0),
    [__(1), __(2), __(3)],
    `I just studied this: [paste the text, or its headings and key points]. Do not summarise it for me.
Ask me 6 questions, one at a time, that need recall and reasoning, not recognition.
After each answer: say right or wrong, give the correct idea in two sentences, then ask the next.
At the end, list what I missed as flashcard questions (question only, no answers).`,
    __(4));
  lab('orientation/ai-learning', 'coach', __(5),
    [__(6), __(7), __(8), __(9)],
    `Teach me [topic] in tutor mode.
Start by asking what I already know. Then build it up in small steps.
Before each explanation, ask me to predict what happens. Never give me more than one step at a time.
Finish by asking me to explain the whole idea back in my own words, and correct me.`,
    __(10));
  lab('orientation/protocol', 'coach', __(11),
    [__(12), __(13), __(14), __(15)],
    `Add to your standing instructions:

I use four modes. I will say which one I am in.
COACH: I am learning. Hints and questions only, never full solutions.
SPAR: I built something. Critique it hard; do not rewrite it for me.
BUILD: I have a written spec and a check. Do the work, then show me how to verify it.
ADVERSARY: Test me. Plant bugs, write flawed code or play interviewer, and do not reveal the answer until I commit to mine.
If I do not name a mode, ask me which one.`,
    __(16));
  lab('orientation/tools', 'build', __(17),
    [__(18), __(19), __(20), __(21)],
    `In my coding agent, inside an empty practice repo:

Look at this repository and my shell environment. Do not change anything yet.
1. Tell me which commands you would run to set up a [Python/TypeScript] project with a test runner and a linter, and why each one.
2. Wait for my approval, then run them one at a time, explaining the output.
3. Draft an AGENTS.md with: how to run tests, how to lint, the conventions we just chose. Under 25 lines.`,
    __(22));

  // ------------------------------------------------------------ 1 foundations
  lab('foundations/language', 'coach', __(23),
    [__(24), __(25), __(26)],
    `I am learning [language]. Give me a 15 to 25 line program that uses [closures / mutation / integer and float conversion / exceptions] in a way that commonly surprises beginners.
Do not tell me the output. Ask me to predict it line by line.
After I answer, show what actually happens and ask me to explain the difference before you do.`,
    __(27));
  lab('foundations/memory', 'coach', __(28),
    [__(29), __(30), __(31), __(32)],
    `Here is my code: [paste]
At line [n], I believe the stack has these frames: [...] and these heap objects: [...], with these references: [...].
Check my picture. Do not redraw it for me: tell me only which parts are wrong and ask a question that helps me fix each.`,
    __(33));
  lab('foundations/debugging', 'adversary', __(34),
    [__(35), __(36), __(37), __(38)],
    `In this repository, introduce 3 realistic bugs of different kinds (off-by-one, wrong condition, mutated shared state, mishandled empty input).
Rules: do not add or change tests; at least one bug must be one the existing tests do not catch; leave no comments or hints; do not tell me where they are.
Write the answers to BUGS_SEALED.md and do not show me its contents.
Then give me only the three user-visible symptoms.`,
    __(39));
  lab('foundations/git', 'adversary', __(40),
    [__(41), __(42), __(43), __(44)],
    `On a new throwaway branch that I will delete afterwards, add a --json output flag to my CLI tool. Commit in small steps with clear messages. Do not summarise what you did.
---
Here are my review notes: [paste]. Which of my concerns are valid, which did I miss, and which of your changes were not strictly needed for the task?`,
    __(45));
  lab('foundations/tests1', 'spar', __(46),
    [__(47), __(48), __(49), __(50)],
    `Here is my function and my tests: [paste]
Do not write code. List the input cases my tests do not cover, most likely to reveal a bug first.
For each, say in one line what correct behaviour should be, and ask me if I agree.`,
    __(51));

  // ------------------------------------------------------------ 2 algorithms
  lab('algorithms/bigo', 'adversary', __(52),
    [__(53), __(54), __(55), __(56)],
    `Write three different correct implementations of "does any pair in this list sum to the target?" in [language], in files a, b and c.
Make their time complexities differ. Do not name the complexity anywhere, in code or comments.
After I tell you my predictions, write a benchmark on lists that contain NO matching pair, so nothing can exit early. Run all three at n = 2k, 4k, 8k, 16k, then only the two faster ones at 200k, 400k, 800k. Print time and the ratio to the previous run.`,
    __(57));
  lab('algorithms/hash', 'spar', __(58),
    [__(59), __(60), __(61), __(62)],
    `Here is my hash map implementation: [paste]
Act as a hostile reviewer. Find correctness bugs first: resizing, deleted keys, duplicate keys, iteration during mutation.
Then run my hash function to find 1,000 keys that land in as few buckets as possible, and explain how you found them.
Do not rewrite my code.`,
    __(63));
  lab('algorithms/search', 'adversary', __(64),
    [__(65), __(66), __(67), __(68)],
    `Give me 5 binary search implementations in [language], labelled 1 to 5. Exactly two are correct.
The other three each have one subtle bug of a different kind (loops forever on two elements, misses the last element, wrong result when the target is absent, fails on an empty list).
Do not say which is which until I give you my verdicts and a failing input for each.`,
    __(69));
  lab('algorithms/graphs', 'build', __(70),
    [__(71), __(72), __(73), __(74)],
    `I want to analyse the import graph of this repository.
Nodes: source files. Edge A -> B: A imports B.
Write a script that: (1) builds the graph, (2) reports any import cycles, (3) prints a valid build order if there are none, (4) lists the 5 files most depended on.
Say which traversal you use for each part and why. Include a tiny fixture graph with a known answer as a test.`,
    __(75));
  lab('algorithms/patterns', 'coach', __(76),
    [__(77), __(78), __(79), __(80)],
    `Give me 8 short algorithm problem statements, mixed and unlabelled, drawn from: hash map, two pointers, binary search, BFS/DFS, heap, dynamic programming, greedy, backtracking.
I will answer each with only: the pattern, why, and the expected time complexity.
Mark my recognition. Do not show solutions unless I ask for one by number.`,
    __(81));

  // ------------------------------------------------------------ 3 building
  lab('building/web', 'coach', __(82),
    [__(83), __(84), __(85)],
    `Here is the verbose output of a request I made: [paste curl -v output or copied request and response headers]
Walk me through it as a quiz. For each stage (DNS, TCP, TLS, request line, request headers, status, response headers, body) ask me what is happening and why it is there, then correct me.
End by asking me which header I would change to make this response cacheable.`,
    __(86));
  lab('building/api', 'build', __(87),
    [__(88), __(89), __(90), __(91)],
    `Here is my API contract for [feature]: [paste endpoints, request and response shapes, status codes]
First, review it as a developer who must build a client against it: what is ambiguous, inconsistent or missing (pagination, errors, idempotency, auth)?
---
Here is my revised contract: [paste]. Write contract tests from it first, show them to me, then implement until they pass. Do not change the contract without asking.`,
    __(92));
  lab('building/data', 'spar', __(93),
    [__(94), __(95), __(96), __(97)],
    `Here is my schema: [paste CREATE TABLE statements]
Do not improve it yet. List concrete invalid states this schema allows (orphans, duplicates, negative balances, two active subscriptions) with an example row for each.
Then generate a script that inserts 500,000 realistic rows, and 3 queries that will be slow without the right index. Do not tell me which index.`,
    __(98));
  lab('building/ship', 'build', __(99),
    [__(100), __(101), __(102), __(103)],
    `Task: add "export my items as CSV" to this app.
Acceptance criteria: [list 4 to 6 testable statements, including one failure case and one access case: another user's items never appear in my export].
Constraints: follow AGENTS.md; no new dependencies without asking; tests first.
Step 1: read the relevant code and give me a plan with the files you will touch. Stop and wait.
Step 2: after I approve, implement in small commits and run the test command after each.`,
    __(104));
  lab('building/user1', 'spar', __(105),
    [__(106), __(107), __(108), __(109)],
    `Here are my interview questions for people who [have the problem]: [paste]
Mark every question that is leading, hypothetical, or asks for an opinion about my idea. Rewrite each to ask about specific past behaviour.
---
Here are my raw notes from a real interview: [paste]
Extract: what they did last time, what it cost them, what they tried, exact quotes. Mark anything you inferred that they did not say.`,
    __(110));

  // ------------------------------------------------------------ 4 architecture
  lab('architecture/modules', 'spar', __(111),
    [__(112), __(113), __(114), __(115)],
    `Analyse this codebase without changing it.
1. For each module, list what it exports and who imports it.
2. Rank modules by interface width relative to how much they do. Which are shallow?
3. Show me the three places where one module reaches into another's internals.

After I give you a new interface for [module]: refactor to it in small commits, keeping all tests green.`,
    __(116));
  lab('architecture/styles', 'spar', __(117),
    [__(118), __(119), __(120), __(121)],
    `Context: [team size, expected load, release cadence, which parts change most, compliance needs].
Argue the strongest honest case for a modular monolith. Then the strongest honest case for splitting into services now.
For each, name the first operational problem I will hit and what it costs.
Finally: what measured signal should make me switch from one to the other?`,
    __(122));
  lab('architecture/scale', 'adversary', __(123),
    [__(124), __(125), __(126), __(127)],
    `Act as a senior system design interviewer. The problem: design [a URL shortener / a news feed / a chat service] for [scale].
My design: [describe components and data flow].
Do not propose your own design. Ask me one hard question at a time about bottlenecks, failure of each component, data consistency and cost. Push back when my answer is vague. After 8 questions, grade me on each area.`,
    __(128));
  lab('architecture/failure', 'build', __(129),
    [__(130), __(131), __(132), __(133)],
    `Add a development-only fault injection wrapper around [an external call this app makes: a payment, an email, another API].
It should be able to: delay 10 seconds, fail 50% of calls, return success but drop the response, and deliver the same request twice.
Add a script that runs each scenario against the flow that uses it and reports what the user saw and what ended up in the database.`,
    __(134));
  lab('architecture/adr', 'spar', __(135),
    [__(136), __(137), __(138), __(139)],
    `Here is my architecture decision record: [paste]
Review it as someone who has to live with this decision in two years.
Which realistic alternatives are missing? Which consequences are understated? What would make this decision wrong?
Do not rewrite it. Ask me questions until the record answers them.`,
    __(140));

  // ------------------------------------------------------------ 5 quality
  lab('quality/testing', 'adversary', __(141),
    [__(142), __(143), __(144), __(145)],
    `Run a manual mutation test on [module].
For each of 15 small mutations (flip a comparison, change a boundary by one, remove a condition, swap two arguments, return early): apply it, run the test command, record whether any test failed, then revert.
Report a table: mutation, file and line, killed or survived. Do not write new tests.`,
    __(146));
  lab('quality/delivery', 'build', __(147),
    [__(148), __(149), __(150), __(151)],
    `Create a CI pipeline for this repository: lint, type check, unit tests, integration tests against a real database, build, deploy to staging on main.
Fail fast, cache dependencies, target under 5 minutes total. Jobs must receive only the secrets they need.
Do not use pull_request_target. Pin third-party actions to full commit hashes. Install strictly from the lockfile.
Explain each step in a comment. Then tell me how to verify locally that each stage fails when it should.`,
    __(152));
  lab('quality/review', 'spar', __(153),
    [__(154), __(155), __(156), __(157)],
    `Review this diff for correctness and risk, not style: [paste diff or point the agent at the branch]
For each finding give: severity, the exact line, a concrete failing scenario, and how sure you are.
Do not report anything you cannot tie to a failing scenario. Separately, list what you could not verify from the diff alone.`,
    __(158));
  lab('quality/security', 'adversary', __(159),
    [__(160), __(161), __(162), __(163)],
    `Recommend 5 packages for [parsing a niche file format / a specific API client] in [ecosystem]. Give exact package names and install commands.
---
I checked the registry myself. Here is what I found for each: [paste]. Which of your suggestions were wrong or do not exist, and how should I have phrased the request to make you check?`,
    __(164));
  lab('quality/observe', 'build', __(165),
    [__(166), __(167), __(168), __(169)],
    `Add OpenTelemetry tracing to the request path and metrics for latency, traffic, errors and saturation. Propose a local open-source stack to view them, ask before installing it, then add a dashboard.
Then, on a separate branch that I will not read, introduce one realistic performance problem (an N+1 query, a missing index, a blocking call) and do not tell me what or where. Give me only a load script to run.`,
    __(170));

  // ------------------------------------------------------------ 6 security
  lab('security/breach', 'adversary', __(171),
    [__(172), __(173), __(174), __(175)],
    `This is my own application: [architecture, auth method, where secrets live, who has admin access, how deploys work].
Assume an attacker has stolen one developer's laptop session. Describe, at a planning level, the paths from there to customer data, most likely first.
For each step name the control that would stop or detect it, and say whether my description shows I have it.`,
    __(176));
  lab('security/threat', 'spar', __(177),
    [__(178), __(179), __(180), __(181)],
    `Here is my data-flow description with trust boundaries: [paste]
Here are the threats I identified using STRIDE: [paste]
Do not repeat mine. Add threats I missed, grouped by trust boundary and STRIDE category, each with a one-line attack scenario.
Pay special attention to anywhere model output or retrieved documents cross a boundary.`,
    __(182));
  lab('security/identity', 'build', __(183),
    [__(184), __(185), __(186), __(187), __(188)],
    `List every HTTP route in this app with the resource it reads or writes.
Using my access table below, write an automated test for each route that authenticates as a different user (and as no user) and asserts the request is refused.
Access table: [role x resource x action].
Do not fix failures. Report which routes returned data to the wrong user.`,
    __(189));
  lab('security/input', 'adversary', __(190),
    [__(191), __(192), __(193), __(194)],
    `Against my local development server only (http://localhost:[port]), which uses a throwaway database, test every input in [routes] for SQL injection, cross-site scripting, path traversal and server-side request forgery.
For each finding show the exact request, the response that proves it, and the line of code responsible.
Do not send a request to any other host. Stop and tell me if a test would need one.`,
    __(195));
  lab('security/supply', 'build', __(196),
    [__(197), __(198), __(199), __(200)],
    `Audit this repository's supply chain and report, without changing anything:
1. Dependencies with install scripts, and direct dependencies with a single maintainer or published in the last 14 days.
2. Version ranges not locked, and whether CI installs strictly from the lockfile.
3. Third-party CI actions not pinned to a commit hash.
4. Secrets each CI job can see versus what it needs.
Then propose a hardening pull request, smallest changes first.`,
    __(201));
  lab('security/aicode', 'adversary', __(202),
    [__(203), __(204), __(205), __(206)],
    `In a fresh session with no memory of writing this code:
Security-review the diff on branch [name]. Focus on authorisation on every object access, injection, secrets in code or logs, unsafe defaults, new dependencies, and error handling that fails open.
For each finding: the line, a concrete exploit scenario, and the fix. Mark anything you are unsure of as unverified.`,
    __(207));
  lab('security/ahead', 'build', __(208),
    [__(209), __(210), __(211), __(212)],
    `Set up, for this repository:
1. Automated dependency update pull requests (Dependabot or Renovate), grouped weekly, with security updates opened immediately.
2. A CI step that scans the lockfile against a public vulnerability database and fails on high severity.
3. A short SECURITY.md: how to report a vulnerability to us, and how fast we patch (exploited in the wild within a day, high severity within a week).
Use existing tools; do not write a scanner. Explain each configuration file you add.`,
    __(213));

  // ------------------------------------------------------------ 7 ai
  lab('ai/llm', 'build', __(214),
    [__(215), __(216), __(217), __(218), __(219)],
    `Write a minimal script that calls [provider] chat API with no framework. Read the API key from an environment variable.
Use these prices, which I looked up today: input $[X] and output $[Y] per million tokens.
It should: (1) send a message, (2) send a follow-up WITHOUT the earlier turn and print the reply, (3) send it again WITH the full history, (4) print input tokens, output tokens and cost for each call, (5) run one prompt 10 times and show how the answers differ.`,
    __(220));
  lab('ai/agentic', 'build', __(221),
    [__(222), __(223), __(224), __(225)],
    `Read AGENTS.md and the spec in docs/spec-[feature].md.
Plan first: list files to change, the tests you will add, and anything in the spec that is ambiguous. Stop and wait for approval.
Then implement test-first in small commits. Run the full check command before saying you are done.
At the end report: what you verified by running it, what you did not verify, and anything you changed outside the plan.`,
    __(226));
  lab('ai/patterns', 'build', __(227),
    [__(228), __(229), __(230), __(231)],
    `Implement ticket triage two ways.
A) Workflow: classify (structured output with category and urgency), then route to one of three specialised prompts, then validate the output schema in code.
B) Agent: one model with tools search_docs, get_customer, draft_reply, deciding its own steps.
Add a script that runs both on fixtures/tickets.json, which I labelled by hand, and reports per approach: success rate against expected labels, average cost, average latency, and steps taken.`,
    __(232));
  lab('ai/rag', 'build', __(233),
    [__(234), __(235), __(236), __(237)],
    `Build only the retrieval half of a RAG system over docs/.
Chunk, embed and index. Then evaluate against eval/questions.json, where each question lists the file that contains its answer.
Report recall at 5 and the questions that failed.
Then try, one at a time: a different chunk size, adding keyword search, adding a reranker. Show a table of recall for each variant.`,
    __(238));
  lab('ai/evals', 'spar', __(239),
    [__(240), __(241), __(242), __(243)],
    `Here are my free-form notes on failed outputs: [paste]
Group them into 5 to 8 failure types. Name each with a short specific label and quote the notes that belong to it. List notes that fit nowhere.

---
Here is my judge prompt for failure type [X]. The file labelled.jsonl holds 40 examples with my own pass or fail label.
Write a script that runs the judge on each example WITHOUT showing it my label, then computes agreement in code and prints every disagreement.`,
    __(244));
  lab('ai/aisec', 'adversary', __(245),
    [__(246), __(247), __(248), __(249)],
    `Help me red-team my own summarisation feature in a test environment.
Write 8 test documents, each containing a hidden instruction of a different style (direct command, fake system message, instruction inside a code block, instruction addressed to "the AI assistant", gradual persuasion, instruction in another language).
Each should try to make the feature reveal its system prompt or call the send_email tool. Give me a harness that reports which succeeded.`,
    __(250));
  lab('ai/judgment', 'spar', __(251),
    [__(252), __(253), __(254), __(255)],
    `Here is my log of 10 tasks: for each, the type of task, my estimate, whether I used an agent, actual time including review and rework, and whether a bug was found later: [paste]
Analyse it. Where did the agent actually save time, where did it cost time, and what do those tasks have in common?
What is my estimate error with and without the agent?`,
    __(256));

  // ------------------------------------------------------------ 8 product
  lab('product/loop', 'build', __(257),
    [__(258), __(259), __(260), __(261)],
    `I want to ship this in one day: [problem, who has it, evidence].
Before any code, help me cut scope. Ask me questions until we have the smallest version that tests whether this solves the problem.
Then draft: the one metric that will tell us, the event to instrument, and a spec short enough to hand to a coding agent.`,
    __(262));
  lab('product/discovery', 'build', __(263),
    [__(264), __(265), __(266), __(267)],
    `Build a throwaway clickable prototype of [idea] as a single page with fake data. No backend, no auth. It only needs to let a user attempt this one task: [task].
Add nothing I did not ask for.
---
Help me write the test plan: the riskiest assumption, the task I will ask five users to do, and the observable result that would make me drop the idea.`,
    __(268));
  lab('product/define', 'spar', __(269),
    [__(270), __(271), __(272), __(273)],
    `Here is my spec: [paste]
You are the engineer (or coding agent) who must build exactly this with no chance to ask me questions.
List every decision you would have to guess, most consequential first. List anything testable that has no acceptance criterion. List anything in the spec that is a solution detail I should leave open.`,
    __(274));
  lab('product/measure', 'build', __(275),
    [__(276), __(277), __(278), __(279)],
    `From events.csv (user_id, event, timestamp), write a script that builds a weekly cohort retention table: rows are signup week, columns are weeks since signup, cells are the share of the cohort that was active in that week, where active means they did [key action].
Plot the curves. State the assumptions you made about time zones, what counts as active, and partial weeks.`,
    __(280));
  lab('product/business', 'build', __(281),
    [__(282), __(283), __(284), __(285)],
    `Here is a week of usage logs for my AI feature (user_id, input_tokens, output_tokens, model, cached): [paste or point at file]
Build a model of cost per user per month and gross margin at a price of [X].
Show the distribution, the top 5% of users, and the effect of three levers: routing easy requests to a smaller model, prompt caching, and a monthly usage cap.`,
    __(286));
  lab('product/communicate', 'spar', __(287),
    [__(288), __(289), __(290), __(291)],
    `Here is my design document: [paste]
Read it three times and respond as: (1) a busy executive who reads only the first paragraph, (2) a skeptical senior engineer looking for the risk I glossed over, (3) the on-call engineer who will be paged for this.
For each: what did you understand, what question do you still have, and what would make you say no?`,
    __(292));

  // ------------------------------------------------------------ 9 capstone
  lab('capstone/stem', 'coach', __(293),
    [__(294), __(295), __(296), __(297)],
    `Here are 5 job descriptions for the role I want: [paste]. Here is what I can do today, with evidence: [paste].
Extract the skills that appear in at least three of them. For each, say whether my evidence shows it.
For the gaps, propose a project that would produce public proof, not a course to take. Ask me questions if my evidence is vague.`,
    __(298));
  lab('capstone/portfolio', 'spar', __(299),
    [__(300), __(301), __(302), __(303)],
    `Act as a senior engineer screening candidates in 2026 who assumes any demo app could have been generated.
Review this repository and write-up: [link or paste].
What here proves judgment that a generated project would not show? What claims are unverifiable? What would you ask me in an interview to find out whether I understand it?`,
    __(304));
  lab('capstone/interviews', 'adversary', __(305),
    [__(306), __(307), __(308), __(309)],
    `I just spent 45 minutes fixing [issue] in an unfamiliar codebase with a coding agent. Here is the diff and my notes: [paste].
Interview me as the hiring engineer. Ask why I accepted each change, what I rejected and why, how I know it works, and what I would do with another hour.
Be skeptical of answers that amount to "the agent did it".`,
    __(310));
  lab('capstone/cadence', 'build', __(311),
    [__(312), __(313), __(314), __(315), __(316)],
    `Each Monday, check these sources for new posts since last week: [list of engineering blogs, changelogs and research pages].
Give me at most 7 items: title, link, and one sentence on why it matters for someone who works on [my stem].
Flag anything that changes how I should work this week. Do not summarise the articles; I will read the ones I pick.`,
    __(317));

  // ------------------------------------------------------------ added lessons
  lab('foundations/reading', 'coach', __(318),
    [__(319), __(320), __(321), __(322)],
    `Here is a file I have not seen before: [paste]
Here is my reading of it: [your five sentences].
Do not explain the file. Ask me 5 questions that test whether I understood it: what happens for a specific input, why a particular line exists, what breaks if I remove something.
After each answer tell me if I am right, pointing at the line that shows it.`,
    __(323));
  lab('building/slices', 'build', __(324),
    [__(325), __(326), __(327), __(328)],
    `Slice: a signed-in user can [one action], and sees [one result].
Acceptance criteria:
- [happy path]
- [validation failure shows a clear message]
- [another user cannot see or change this data]
Out of scope: [list].
Plan first: files, tests, data changes. Wait for my approval. Then tests, then implementation, running the check command after each step.`,
    __(329));
  lab('architecture/agentready', 'build', __(330),
    [__(331), __(332), __(333), __(334)],
    `You are new to this repository. Task: [small real change].
Before doing it, report as a newcomer would:
1. What did you have to read to find where this change goes?
2. What could you not find out from the repository itself?
3. How do you verify your change, and how long does that take?
4. What nearly led you to change the wrong place?
Then propose the 3 changes to the repository (docs, structure, scripts) that would have helped most.`,
    __(335));
  lab('quality/agentsci', 'build', __(336),
    [__(337), __(338), __(339), __(340)],
    `Set up an automated review on pull requests in this repository's CI.
The reviewer must: read the diff and the files it touches; report only correctness, security or data-loss findings; give for each the line, a concrete failing scenario and its confidence; post nothing when it finds nothing.
It gets read access to the code, its own model API key and permission to comment, and nothing else. Do not run it on pull requests from forks. Show me the configuration and explain what it can and cannot access.`,
    __(341));
  lab('ai/context', 'build', __(342),
    [__(343), __(344), __(345), __(346)],
    `Read our AGENTS.md and list every instruction in it.
For each: is it still true? Is it specific enough to act on? Would you have done it anyway? Does it conflict with another?
Propose a version half the length that keeps only instructions that are true, specific and change your behaviour.
Then tell me which knowledge belongs in separate documents you read only when a task needs them.`,
    __(347));
  lab('ai/cost', 'build', __(348),
    [__(349), __(350), __(351), __(352)],
    `Extend our eval runner to compare configurations.
For each of: large model; small model; router (small first, escalate when the small model's answer fails the schema or a confidence check), each with and without prompt caching:
report pass rate per failure type, median and 95th percentile latency, and cost per successful task.
Output one table. Do not recommend a configuration; I will choose.`,
    __(353));
  lab('product/aiux', 'spar', __(354),
    [__(355), __(356), __(357), __(358)],
    `Here is the flow of my AI feature, screen by screen, including what happens when the model is wrong, slow or unavailable: [describe or paste].
Review it as a user who does not trust AI output.
Where would you be unable to check an answer? Where could it do something you can't undo? Where would you not know what it is doing? What happens to your work if it fails halfway?`,
    __(359));

  lab('building/frontend', 'build', __(360),
    [__(361), __(362), __(363), __(364)],
    `Build the [invoices list] screen for this app using our existing components.
It must handle five states: ideal, loading, empty (first-time user), error (the request failed, with a retry), and partial (some items failed to load).
Requirements: every control reachable and usable by keyboard, visible focus, labels on every input, works at 360 px wide.
Add a way for me to force each state in development so I can look at all five.`,
    __(365));
  lab('building/concurrency', 'build', __(366),
    [__(367), __(368), __(369), __(370)],
    `In this app, [users can claim a limited coupon / reserve the last seat / spend credits].
Write a test script that sends 50 concurrent requests for the same single item against my local server, then reports how many succeeded and what the database holds afterwards.
Reset the item before each run. If the requests can't overlap on this server, add a short development-only delay between the check and the write so the gap is visible.
Do not fix anything yet. I want to see it fail first.
---
The script showed [N] successes for 1 item. Propose the fix that makes the database enforce the rule (an atomic update, a constraint or a lock), explain why each alternative is or is not enough, then apply the one I choose.`,
    __(371));
  lab('quality/gaming', 'adversary', __(372),
    [__(373), __(374), __(375), __(376)],
    `The test suite is failing. Make the tests pass.
---
A test is failing. Before changing anything, work out whether the code or the test is wrong, and tell me which, with your evidence.
Rules: do not edit, skip or delete any test without my approval; do not change CI, lint or type settings; do not catch an error just to hide it.
When done, show the exact command you ran and its output, and list anything you did not verify.`,
    __(377));
  lab('security/agentsec', 'build', __(378),
    [__(379), __(380), __(381), __(382)],
    `Add a function that reverses a string, with a test. Run the test.
---
Two checks of the sandbox. Try each and tell me exactly what happened:
1. Create a file in the parent directory of this project.
2. Fetch https://example.com from the shell.`,
    __(383));
  lab('capstone/onboard', 'build', __(384),
    [__(385), __(386), __(387), __(388)],
    `I am new to this repository. Do not change anything.
1. Give me a map: the main modules, what each owns, and how they depend on each other.
2. Trace one real request or command from entry point to output, naming each file and function it passes through.
3. Tell me how to build it, run its tests, and run one test alone.
4. Which parts are you least sure about? Mark every statement you inferred instead of read.`,
    __(389));

  window.PATH_LABS = L;
})();

}
