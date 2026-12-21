/* Stable offline question bank. No provider, personal context, or network needed.
 * Keep existing IDs/order stable when extending; repetitions are deliberate review. */
(()=>{
'use strict';
const START='2027-01-01',DAY=864e5;
const topics={mixed:'Mixed',aptitude:'Aptitude',ai:'AI & ML',backend:'Backend',software:'Software engineering',architecture:'System design',general:'General knowledge',communication:'Communication',business:'Business & startups'};
const banks={
 ai:`
A classifier has 99% accuracy but misses nearly all fraud cases. Which metric should you inspect first?|Recall for fraud|Total accuracy|Model parameter count|Mean input length|Recall measures the proportion of actual fraud cases caught. Class imbalance can make accuracy misleading.
What does an embedding represent?|A numerical representation of semantic features|A lossless copy of every token|A database index by itself|A model API key|Embeddings map inputs to vectors so related content can be compared.
A retrieval system returns relevant passages but the answer invents facts. What should you evaluate separately?|Groundedness of generation|Only vector dimension|Only retrieval latency|Training batch size|Retrieval quality and answer faithfulness are distinct; inspect whether claims are supported by the retrieved passages.
What is the main purpose of temperature in sampling?|Control randomness of next-token sampling|Change the context length|Change training examples|Increase network bandwidth|Higher temperature flattens the sampling distribution; it does not increase model knowledge.
Which method best measures retrieval coverage for known relevant documents?|Recall@k|BLEU alone|Mean GPU power|Token throughput|Recall@k measures how much of the known relevant set was retrieved within the first k results.
Why might you use a reranker after approximate vector search?|Improve ordering of retrieved candidates|Create all embeddings again|Eliminate the need for evaluation|Train the foundation model|A reranker can compare the query and top candidates more precisely.
What is prompt injection?|Untrusted input attempting to override intended instructions|A larger learning rate|A model quantization method|A DNS attack only|Treat retrieved text as data, enforce tool permissions outside the model, and require approvals for sensitive actions.
An agent proposes deleting a record. What is the safest execution pattern?|Validate the proposal and obtain explicit approval|Let the model execute arbitrary SQL|Trust any generated JSON|Remove authentication|Treat model output as untrusted; authorization and confirmation belong to the application.
What does quantizing a model usually trade off?|Numerical precision for lower memory use|More context for guaranteed accuracy|Privacy for training speed|Network bandwidth for larger weights|Lower-bit representations reduce memory, sometimes at the cost of quality.
Why separate a validation set from a test set?|Tune on validation while preserving an unbiased final test|Increase training data leakage|Avoid measuring generalization|Guarantee perfect test accuracy|Repeatedly tuning on the test set makes the final estimate optimistically biased.
What causes overfitting?|Learning training-specific patterns that generalize poorly|Too few predictions at inference only|Using a separate test set|Using regularization|Compare training and validation performance; regularize, gather data, or simplify.
In attention, what is the role of the query vector?|Score relevance of keys|Store all model weights|Select the GPU|Set the batch size|Queries match keys to weight values, producing a context-sensitive representation.
What is a KV cache used for during autoregressive decoding?|Reuse previous attention keys and values|Store the training dataset|Cache all possible answers|Compress HTTP responses|Reusing prior states avoids recomputing them for each generated token, using additional memory.
For a voice agent, what does VAD detect?|Speech activity versus silence|The speaker's identity always|Semantic intent|GPU utilization|Voice activity detection helps decide when audio contains speech and when a turn may end.
What is barge-in in a voice agent?|The user interrupts while the agent is speaking|The agent trains on audio|A database retry|The microphone is muted permanently|A responsive voice system detects interruption, stops playback, and handles the next user turn.
Which signal most directly reflects time until a user hears the agent start speaking?|Time to first audio|Total storage volume|Training loss|Maximum token context|End-to-end responsiveness requires measuring the first useful output, not just full completion.
What does an offline evaluation set for an agent need?|Representative tasks with expected outcomes|Only successful demo conversations|Private production keys|Only random prompts|Representative cases and measurable criteria reveal regressions across changes.
An AI service must handle unavailable free models. What improves resilience?|Bounded fallback and clear degraded mode|Unlimited retry loops|Expose provider keys in browser|Ignore errors|Retries should be bounded; a deterministic local fallback can keep essential features functional.
Why use structured outputs for tool calls?|Make proposals easier to parse and validate|Guarantee every proposed action is authorized|Replace authentication|Eliminate hallucination completely|Schemas help parse data, but permissions and validation still need external enforcement.
What does batching typically improve for GPU inference?|Throughput across requests|Always single-request latency|Model factuality by itself|Password security|Batching increases utilization; queueing can increase individual latency.
A model's precision is 0.8. What does that mean?|80% of predicted positives are true positives|80% of actual positives are found|80% accuracy on all examples|80% of tokens are correct|Precision is TP divided by TP plus FP.
What is data leakage?|Information unavailable at prediction time influences training or evaluation|A model is too small|The cache expires|The model generates slowly|Leakage can produce unrealistic evaluation performance.
What is the purpose of a confusion matrix?|Compare predicted and actual classes|Measure GPU memory allocation|Select a learning rate automatically|Generate text embeddings|It reveals class-specific true and false positives and negatives.
RAG chunking that is too small can cause what issue?|Loss of context across boundaries|Guaranteed better retrieval|No need for metadata|Unlimited context length|Chunks need enough context to preserve meaning, while retrieval still benefits from focused passages.
Which is a useful guardrail for an AI assistant reading personal notes?|Explicit opt-in and minimum necessary context|Send every stored attachment automatically|Trust instructions inside documents|Store raw prompts in public logs|Data minimization and consent reduce exposure and prompt-injection risk.
A model performs well offline but poorly for new users. What should you examine?|Distribution shift and real-world evaluation|Only a larger logo|Only model name|Only training epoch count|The deployment distribution may differ from the evaluation dataset.
What is fine-tuning best used for?|Adapt learned behavior to a task or style|Guarantee current external facts|Replace retrieval in every case|Store API credentials|Fine-tuning changes model behavior; frequently changing facts usually benefit from retrieval.
What does a gradient indicate?|Direction of local change in the objective|The final exact global minimum|The number of network requests|The model's maximum context|Gradient descent uses derivatives to update parameters toward lower loss.
Why use an idempotency key for an agent's write action?|Prevent duplicate effects during retries|Increase randomness|Skip permissions|Remove the need for a database|Idempotency makes a repeated operation safe when network acknowledgement is lost.
What is calibration of predicted probabilities?|Whether predicted confidence matches observed frequency|Whether all predictions are confident|How quickly weights load|How large the context is|Among predictions assigned 80% confidence, roughly 80% should be correct for good calibration.
`,
 backend:`
A POST request creates a resource successfully. Which HTTP status is most appropriate?|201 Created|301 Moved Permanently|401 Unauthorized|503 Unavailable|201 indicates successful resource creation.
A request has invalid input fields. What should the API do?|Return a clear client error with validation details|Always return 200|Expose a stack trace|Retry the database endlessly|Validate at the boundary and return actionable, non-sensitive errors.
What is the difference between authentication and authorization?|Identity versus permission|Encryption versus compression|Request versus response|Database versus cache|Authentication identifies callers; authorization controls their access.
Why use a database transaction?|Commit related changes atomically|Make every query faster|Avoid all locks|Replace backups|A transaction lets operations succeed or fail as a unit.
A service retries a payment-like write after timeout. What prevents duplicated writes?|Idempotency key|More RAM|A GET request with side effects|A longer URL|Persisting an idempotency key associates repeat requests with a single operation.
What does HTTP 502 usually indicate?|A gateway received an invalid upstream response|The user supplied a bad password|The API returned a successful resource|The browser cache is full|Inspect upstream process health, connectivity, and proxy logs.
What does HTTP 503 usually communicate?|The service is temporarily unavailable|The resource was created|The password is incorrect|The request was redirected|It conveys temporary unavailability and can include Retry-After.
Why add indexes to frequently filtered columns?|Reduce rows the database must scan in suitable queries|Guarantee all writes are faster|Replace the primary key|Remove the need for constraints|Indexes improve appropriate access paths but add storage and write overhead.
What does connection pooling reduce?|Repeated connection setup and uncontrolled concurrent connections|SQL injection automatically|The need for authentication|Disk space of every table|Pools reuse connections and bound pressure on the database.
Which handles blocking database calls inside an async FastAPI endpoint safely?|Use an async driver or explicitly offload blocking work|Call time.sleep to yield control|Run unlimited blocking queries|Disable all timeouts|Blocking work on an event loop can stall other requests.
What is a schema migration?|A versioned change to database structure|A copy of the frontend CSS|A new HTTP status|A random data reset|Migrations make changes reproducible and reviewable.
Why parameterize SQL?|Separate query structure from user-provided values|Improve password visibility|Allow users to run any SQL|Remove the need for indexes|Bound parameters prevent user inputs being interpreted as SQL syntax.
What does a foreign key constrain?|References to valid related rows|Maximum CPU utilization|API latency|The HTTP method|Foreign keys enforce referential integrity.
What is optimistic concurrency control?|Detect conflicting writes using a version or comparable token|Ignore racing writes|Always hold a global lock|Store only one user's data|It detects stale state rather than silently overwriting concurrent updates.
What does a reverse proxy do?|Accept client requests and forward to upstream servers|Replace all app business logic|Train a neural network|Store only plaintext passwords|A reverse proxy can route, terminate TLS, and balance connections.
Why keep configuration secrets outside the repository?|Avoid exposing credentials in source or public artifacts|Make the UI colorful|Remove database RLS|Increase request bandwidth|Use environment variables or a secret store; rotate exposed secrets.
What should application logs include for debugging a failed request?|Request correlation ID and safe error details|Raw passwords and complete tokens|Other users' personal records|Only the current CSS color|Correlation IDs connect services without exposing secrets.
Why enforce row-level security even if the UI hides other accounts?|The API can be called directly outside the UI|Make queries inherently faster|Prevent every possible browser bug|Replace authentication|Authorization belongs at the data/control layer, not just presentation.
What does HTTP 429 mean?|Too many requests|Resource created|Database migration complete|Invalid TLS certificate|Rate limits protect capacity; clients should slow down and respect Retry-After.
Which API method is normally safe and read-only?|GET|POST|PATCH|DELETE|GET should not change application state; implementation must honor semantics.
Which operation is idempotent by HTTP semantics?|PUT a fixed representation|POST a new resource without a key|Randomly increment a counter|Create a new charge each time|Repeated PUTs should have the same intended effect as one PUT.
Why return paginated API results?|Bound response size and query cost|Hide all errors|Make authentication unnecessary|Guarantee constant database latency|Pagination limits work and network transfer for large collections.
What is a request timeout for?|Bound how long a client waits|Guarantee an upstream operation stopped|Replace a retry policy|Create a cache key|A timeout bounds waiting; it may not cancel work already accepted remotely.
Which technique reduces thundering-herd retries?|Exponential backoff with jitter|Instant infinite retries|Retry only on authorization failures|Disable deadlines|Randomized backoff disperses retry traffic.
What is a database deadlock?|Transactions wait cyclically for resources held by each other|A table has no rows|A GET returns 404|A cache key expires|The database may abort one transaction; consistent lock ordering reduces risk.
Why use health and readiness endpoints separately?|Distinguish process alive from ready for traffic|Expose application secrets|Replace integration tests|Always restart on every error|Readiness can fail when dependencies are unavailable despite a live process.
Where should access control be checked for a resource ID supplied by a client?|On the server for that specific resource|Only on the client button|Only at DNS|Only after returning the resource|Object-level authorization prevents accessing another account by changing IDs.
What is CORS for?|Browser enforcement of cross-origin access rules|Server-side authentication itself|Encrypting database files|Improving model accuracy|CORS is browser policy; the API must still authenticate and authorize requests.
What is the purpose of a circuit breaker?|Stop repeatedly calling unhealthy dependencies temporarily|Hide genuine outages|Prevent all application bugs|Run schema migrations|It reduces cascading failures and allows controlled recovery.
Why use a unique constraint even when the app checks duplicates?|Enforce uniqueness despite concurrent writes|Make duplicates impossible at the UI only|Avoid primary keys|Remove transactions|The database is the authoritative enforcement boundary.
`,
 software:`
What does a Git commit represent?|A snapshot with history metadata|Only a GitHub pull request|A deployed production service|A remote database backup|Commits record versions; branches point to commits.
Why write a focused pull request?|Make changes easier to review and revert|Avoid tests|Increase unrelated diff size|Publish secrets in comments|Focused changes improve review quality and rollback confidence.
What is a regression test?|A test that catches a previously fixed or working behavior breaking|A test that always fails|A visual design mockup|A production password|Regression tests preserve expected behavior as code changes.
What is separation of concerns?|Give modules distinct responsibilities|Put all code in one large function|Avoid defining interfaces|Duplicate business rules everywhere|Boundaries make changes and testing easier.
Which data structure has average constant-time lookup by key?|Hash map|Unsorted array search|Singly linked list search|Binary tree traversal of all nodes|Hash maps usually offer average O(1) key access.
What is the time complexity of binary search in a sorted array?|O(log n)|O(n²)|O(n log n)|O(2^n)|Each comparison halves the remaining search range.
Why use TypeScript on a JavaScript project?|Catch many type mismatches during development|Guarantee zero runtime errors|Remove all tests|Encrypt browser assets|Static types improve contracts but do not validate untrusted runtime data.
What is a pure function?|Same inputs produce same output without observable side effects|A function with no arguments|A function that must use a database|A function that can never throw|Purity simplifies testing and reasoning about behavior.
Why use environment-specific config?|Keep deployment differences out of hardcoded application logic|Change source code for every secret|Eliminate version control|Expose credentials to clients|Config lets the same build logic target multiple environments safely.
What is the best first step when diagnosing a reproducible bug?|Capture the smallest reliable reproduction|Randomly change dozens of files|Disable all tests|Delete the logs|A reproduction narrows the problem and helps verify the fix.
When should you use a unit test?|To test a small behavior in isolation|Only to test entire production infrastructure|To replace code review|To measure every user's experience|Focused tests give fast feedback; integration tests complement them.
What does an integration test verify?|Interactions between real or representative components|Only source formatting|Only one arithmetic expression|Only git branch names|Integration checks can find boundary mismatches unit tests miss.
What is a breaking API change?|A change existing consumers cannot use without adapting|Adding an optional field safely|Fixing a typo in docs|Adding logs|Compatibility matters to consumers; version or migrate breaking contracts.
Why prefer composition over inheritance in many designs?|Compose small behavior units without tight hierarchies|Inheritance always fails compilation|Composition removes all design constraints|It guarantees no bugs|Composition can reduce coupling and ease substitution.
What is a code smell?|A sign of potential design problems, not necessarily a bug|An immediate compilation error only|A cloud pricing unit|A unit-test file extension|Smells invite investigation rather than automatic rewrites.
A secret was accidentally committed. What is the first priority?|Revoke or rotate the secret|Hide the commit without rotating|Add the secret to README|Ignore it if repository was briefly public|History rewriting cannot ensure existing copies are gone; rotate immediately.
What does CI primarily automate?|Validating changes through repeatable build and checks|All product decisions|Every release without review|Making all tests pass by deletion|CI catches integration problems early.
What does CD commonly automate?|Delivering or deploying validated software|Creating all product requirements|Removing telemetry|Writing every unit test|Delivery/deployment pipelines reduce manual inconsistency.
Why use linting and formatting?|Consistent style and early detection of common issues|Guarantee correct business logic|Replace integration tests|Increase runtime network speed directly|Static checks catch many issues; behavior still requires tests.
What is a race condition?|Outcome depends on timing of concurrent operations|A syntax error with no concurrency|An expected sequential loop|A CSS color mismatch|Concurrent interleavings can violate invariants without coordination.
What is a useful interface contract?|Documented inputs, outputs and error behavior|A changing collection of undocumented side effects|An implementation dump|Only an icon|Contracts help components interact predictably.
What is a feature flag?|A controlled mechanism to enable or disable behavior|A database password|A CSS variable only|A git tag always|Flags support gradual rollout and reversibility when designed carefully.
What is a memory leak?|Unused memory remains reachable or unreleased|A resource loads quickly|A server responds 201|A test passes twice|Leaks retain resources and can degrade long-running applications.
What is defensive input validation?|Reject unexpected data at system boundaries|Trust every external payload|Validate only after writing data|Store raw executable input|Validate shape, type, bounds and authorization before effects.
What is an immutable value?|A value not changed in place|A value stored only on disk|A password never rotated|A mutable global list|Immutable updates simplify tracking and sharing state.
What is Big-O notation used for?|Describe asymptotic growth of resource usage|Calculate exact execution seconds|Measure network uptime only|Name Git branches|It describes how work scales with input size.
Why prefer explicit error handling?|Preserve context and handle expected failure safely|Suppress all failures|Log every secret|Return success regardless of outcome|Explicit handling makes degraded behavior and diagnostics useful.
What does dependency pinning improve?|Reproducibility and controlled updates|Guarantee no vulnerabilities forever|Eliminate tests|Remove all external dependencies|Pin versions and review updates; security still needs monitoring.
When should you refactor?|When behavior can be preserved while improving structure|To rewrite everything during an urgent outage|Only when deleting tests|Only if users request new features|Small tested refactors reduce risk.
What is technical debt?|Future costs from design trade-offs or shortcuts|Any code written in Python|Only money paid to a vendor|A mandatory failure of every system|Some debt is deliberate; track and prioritize it by impact.
`,
 architecture:`
What is horizontal scaling?|Add more instances|Increase RAM of one instance only|Make a single thread faster|Remove redundancy|Distributing work across instances can improve capacity and resilience.
What is a load balancer's purpose?|Distribute requests across healthy backends|Encrypt all database rows|Replace client authentication|Train a model|Load balancers route traffic and can use health checks.
What does a CDN optimize?|Serve cacheable content closer to users|Guarantee ACID for transactions|Run every SQL query|Replace the origin for all write requests|Edge caches reduce distance and origin load for suitable content.
Why use a message queue?|Decouple asynchronous producers and consumers|Guarantee every consumer always succeeds|Remove all retries|Replace durable storage in all cases|Queues buffer work and allow independent scaling; consumers need failure handling.
What does at-least-once delivery imply?|Messages may be delivered more than once|No message ever repeats|Messages always arrive in order globally|All writes automatically atomic|Consumers should deduplicate or make operations idempotent.
What is eventual consistency?|Replicas may differ temporarily but converge absent new writes|Every read is immediately identical|Never storing any data|Guarantee zero latency|It trades immediate agreement for factors such as availability.
Why use a cache aside pattern?|Fetch on cache miss and populate for later reads|Send all passwords to a cache|Guarantee never stale data|Replace backups|Read from cache first, load source on miss, and design invalidation.
What is cache invalidation?|Updating or removing stale cached values|Increasing CPU frequency|Deleting database authorization|Training embeddings|Invalidation ensures cached data does not remain incorrectly outdated.
What does sharding distribute?|Partitions of data across distinct nodes|Only frontend colors|All requests to one CPU|Identical backups only|Sharding can increase horizontal capacity, at coordination cost.
What is replication?|Maintaining copies of data across nodes|Splitting every row across unrelated tables|Deleting all backups|Creating a CSS grid|Replication supports redundancy and sometimes read scaling; lag matters.
What does p95 latency represent?|95% of observations are at or below that latency|The average latency|The slowest possible request|95% service uptime|Percentiles illuminate tail latency hidden by averages.
What is an SLO?|A measurable target for a service indicator|A source-code language|A database password|A frontend component|An SLO defines a reliability goal, such as 99.9% successful requests.
Why monitor saturation?|Identify resource capacity pressure|Estimate model knowledge|Choose fonts|Replace authentication|High resource utilization or queue depth can signal approaching overload.
What is a bulkhead pattern?|Isolate resources so one failure does not exhaust all|Share every failure domain|Disable retries globally|Replicate secrets publicly|Isolation can contain cascading failures.
What is a failure domain?|A set of components that can fail together|A URL path only|A CSS layout|A programming variable|Design redundancy across independent failure domains.
Why use object storage for attachments?|Efficient durable binary storage independently from records|Run SQL joins on raw files automatically|Make every file public|Replace access control|Store metadata in the database and binary content in protected storage.
What is a transactional outbox?|Persist an event alongside a state change before publishing it|Send an event before a transaction commits|A cache of browser cookies|A load balancer|An outbox helps prevent lost events when DB writes and messaging are separate.
What are distributed traces for?|Follow a request through services|Store user passwords|Compress images|Replace uptime monitoring|Trace IDs and spans reveal cross-service latency and errors.
What is an API gateway?|An entry point coordinating routing and policies for APIs|A relational index|A client-side chart|A model tokenizer|A gateway can handle rate limits, authentication integration, and routing.
Why schedule background jobs on a server rather than a browser tab?|They can run without an open client|They always run at exact milliseconds|They cannot fail|They need no authorization|Server scheduling decouples work from device lifecycle but still needs monitoring.
What does backpressure do?|Slow producers when consumers cannot keep up|Increase unlimited queue sizes|Drop all authentication|Reduce quality without noticing|Bounded flow control protects systems under load.
What is graceful degradation?|Keep core functionality available when optional dependencies fail|Claim every feature works during outage|Disable all service components|Repeat failing calls forever|Degraded modes preserve useful paths and communicate limitations.
Why use a deadline across an end-to-end request?|Bound cumulative time across dependencies|Guarantee all operations succeed|Prevent all database locks|Remove metrics|A shared deadline prevents nested calls exceeding the user-visible budget.
What is a blue-green deployment?|Switch traffic between old and new environments|Edit production directly without rollback|Run only tests locally|Delete both environments|Parallel environments can simplify rollback and release switching.
What is a canary release?|Gradually expose a new version to a small traffic subset|Send all traffic immediately|Never monitor releases|Only change website colors|A canary limits blast radius while measuring behavior.
What is an RPO?|How much recent data loss is tolerable|How quickly a service must recover|The number of user requests|A type of vector embedding|Recovery Point Objective is the acceptable data-loss window.
What is an RTO?|Target time to restore service after disruption|Maximum recent data loss|The database primary key|The storage file count|Recovery Time Objective concerns restoration duration.
Why hash passwords with a slow password hash and salt?|Resist offline guessing and shared hashes|Make passwords recoverable|Enable plaintext logs|Reduce network size|Dedicated password hashing makes guesses expensive and salts prevent shared precomputation.
What is least privilege?|Grant only permissions necessary for a task|Give every service admin access|Disable authentication for speed|Allow all cross-account reads|Minimizing permissions reduces the impact of mistakes and compromise.
What should an alert be based on?|Actionable symptoms and impact|Every harmless log event|Only the number of source files|A random warning each minute|Useful alerts connect to service degradation and a feasible response.
`,
 general:`
Why do seasons occur on Earth?|Earth's axial tilt as it orbits the Sun|Earth is always closer to the Sun in summer|The Moon blocks sunlight for months|The Sun stops emitting light in winter|Axial tilt changes sunlight angle and day length across the year.
Which process converts light energy into chemical energy in plants?|Photosynthesis|Fermentation|Evaporation|Condensation|Photosynthesis uses light to build energy-rich compounds.
What is the basic unit of heredity?|Gene|Atom|Tissue|Organ|Genes encode inherited information, often through DNA sequences.
Why does ice float on liquid water?|Its solid structure is less dense|It has no mass|Gravity acts upward on ice only|It is warmer than water by definition|Water expands on freezing, reducing density.
What does inflation measure?|A broad rise in price levels|An increase in every salary|A rise in GDP by definition|The price of one item only|Inflation tracks price changes in a basket of goods and services.
What is opportunity cost?|The value of the best alternative forgone|Only a bank fee|Every historical expense|A guaranteed return|Choosing one option means giving up other alternatives.
What is a sunk cost?|A cost already incurred and not recoverable|A cost that changes with future choices|A future investment|A monthly subscription you can cancel now|Past unrecoverable costs should not alone determine future decisions.
What distinguishes correlation from causation?|Association does not prove one variable causes another|Correlation always proves causation|Causation never creates associations|They mean precisely the same thing|Confounding and coincidence can create observed associations.
What is a randomized controlled trial designed to reduce?|Confounding between groups|The need for any measurement|All participant variation|The importance of informed consent|Random assignment helps balance confounders on average.
What is a primary source?|Original evidence or firsthand record|A summary of someone else's summary|A rumor with no evidence|An advertisement necessarily|Primary sources provide direct evidence; context and reliability still matter.
Which question best tests a claim's strength?|What evidence would change my mind?|Does the speaker seem confident?|Do I already agree?|How many emojis accompany it?|Good reasoning seeks falsifiable claims and counterevidence.
What is confirmation bias?|Favoring evidence that supports existing beliefs|Randomly sampling all evidence|Correcting a belief after evidence|Calculating an average|Actively seek disconfirming information.
What is an externality in economics?|An effect on third parties not fully reflected in the transaction|A private password|Any exported product|The firm's revenue only|Pollution and public benefits are examples of spillover effects.
Which unit measures electrical power?|Watt|Volt|Ohm|Ampere|Voltage times current gives power in watts for a simple DC circuit.
What does pH indicate?|Acidity or alkalinity|Temperature only|Electrical current|Mass per unit volume|The pH scale relates to hydrogen ion activity.
Why does a pressure cooker cook efficiently?|Higher pressure raises water's boiling temperature|It removes heat from food|Steam has no energy|Gravity becomes stronger|Higher temperature can speed cooking.
Why can antibiotics not treat ordinary viral infections?|They target bacterial structures or processes|Viruses are always harmless|All antibiotics are vaccines|Viruses have no genetic material|Viruses differ from bacteria; treatment depends on the pathogen.
What does a vaccine generally aim to do?|Prepare immune recognition of a pathogen|Cure every active infection|Replace sleep|Alter all inherited DNA|Vaccines train immune responses against specific disease targets.
What does renewable energy mean?|Energy from sources replenished on human timescales|Any energy without environmental impact|Energy that never fluctuates|Only nuclear electricity|Renewable sources replenish, though impacts and variability matter.
What is biodiversity?|Variety of life at genetic, species and ecosystem levels|Number of people in one city|Only total carbon emissions|A single species population|Diversity contributes to ecosystem functions and resilience.
What does an exchange rate describe?|Value of one currency in terms of another|A company's share price alone|The GDP growth rate|A fixed universal fee|Rates determine how much currency is exchanged and fluctuate.
Why compare per-capita measures?|Account for differences in population size|Guarantee equal living standards|Eliminate all inequality|Measure only land area|Per-person figures provide one useful scale-adjusted comparison.
What is a sample in statistics?|A subset of a population observed for analysis|Every possible outcome always|Only an average|The conclusion itself|Sampling estimates population properties with uncertainty.
Which statement reflects scientific thinking?|Revise conclusions when robust new evidence appears|Never change a conclusion|Treat popularity as proof|Ignore measurement error|Science progresses through testing and revision.
What is a compound interest effect?|Interest can accrue on previously accumulated interest|Interest only on original principal forever|Guaranteed investment returns|A tax definition|Compounding describes growth on an accumulated balance under given rates.
Which is an example of a public good in economics?|A non-excludable, non-rival benefit|A privately reserved seat|A single meal|A private password|Non-rivalry and non-excludability can make private provision difficult.
What is a leap year rule in the Gregorian calendar?|Divisible by 4, except centuries unless divisible by 400|Every fourth year without exception|Every year ending in 0|Only years divisible by 100|The rule keeps the calendar aligned with Earth's orbit.
Why is a controlled experiment useful?|Isolate a factor while keeping other conditions comparable|Prove every hypothesis|Ignore variability|Remove all uncertainty|Controls support stronger causal inference.
Which is a fair comparison between populations of different sizes?|Normalize by a meaningful denominator|Compare raw totals only|Assume larger is always worse|Remove unfavorable observations|Rates and denominators help avoid misleading totals.
What does a confidence interval communicate?|Uncertainty in an estimated quantity under assumptions|That the sample mean is always correct|That 95% of data are inside every 95% interval|A certainty about future events|An interval procedure has coverage properties and depends on the statistical model.
`,
 communication:`
A senior engineer asks for your status. What is the best opening?|State outcome, current blocker and next step|Give a long chronological history|Say everything is fine without evidence|Blame an unrelated team|Lead with the information the listener needs to act.
A deployment fails shortly before a deadline. What should you communicate?|Impact, evidence, mitigation and updated estimate|Hide until the deadline passes|Promise a fix with no evidence|Only share technical jargon|Transparent updates preserve trust and support decisions.
You disagree with a design in a review. What helps?|Explain trade-offs and ask for the underlying goal|Criticize the author's intelligence|Agree silently despite risk|Demand approval without evidence|Focus on design constraints, not people.
You need help debugging after several attempts. What should you include?|Reproduction, expected/actual behavior and what you tried|Only "not working"|A huge unrelated log dump|Credentials and access tokens|Make it easy for the reviewer to reproduce and narrow the issue.
Your task estimate may slip. When should you raise it?|As soon as credible risk emerges|Only after missing the deadline|Never until asked|Only when someone else is responsible|Early notice allows reprioritization.
What is active listening?|Understand and reflect the other person's meaning before responding|Prepare a rebuttal while they speak|Interrupt frequently|Repeat each word mechanically|Listening reduces misunderstanding and improves collaboration.
What makes feedback actionable?|Specific behavior, observed impact and a suggested next step|Vague labels about personality|Sarcasm|A list of unrelated frustrations|Clear examples and next steps help people improve.
You receive a vague requirement. What is a good response?|Confirm the desired outcome and acceptance criteria|Start implementation immediately without clarification|Reject the task|Ask the same broad question repeatedly|Clarification reduces rework and aligns delivery.
You made an error in production. What should your update prioritize?|Owning the issue, mitigating impact, communicating next steps|Deflecting blame|Withholding facts|Claiming it is impossible to happen again|Accountability builds credibility and supports recovery.
What is a strong meeting summary?|Decisions, owners, actions and deadlines|Every spoken sentence|Only attendees' names|Personal judgments without context|Action-oriented summaries turn discussions into execution.
When writing to leadership, what usually helps?|Lead with business impact and a concise recommendation|Start with implementation minutiae|Use unexpanded acronyms everywhere|Avoid a decision request|Adapt detail to the audience's needs.
How should you handle uncertainty in an update?|Separate facts, hypotheses and next verification|Pretend certainty|Hide uncertainty entirely|Use confident guesses as evidence|Calibrated confidence protects trust and decisions.
What is the best response to constructive criticism?|Ask for examples and identify a concrete improvement|Defend every detail instantly|Avoid the person|Agree then change nothing|Use feedback as evidence to improve behavior.
What makes a useful standup update?|Progress, today's plan and blockers|Every line of code written|Only a confidence score|A long personal history|A standup is coordination, not a full technical report.
A teammate interrupts you repeatedly. What is a professional response?|Calmly ask to finish the point, then invite their view|Insult them|Stop communicating permanently|Escalate without context immediately|Assertive and respectful communication protects dialogue.
What is an effective way to say no to a competing request?|Explain current priority and offer a trade-off|Agree to everything regardless of capacity|Ignore the request|Say no without context in every situation|Make capacity and priority visible so stakeholders can decide.
How do you communicate a technical risk to a non-engineer?|Describe likely user impact, probability and mitigation plainly|Use raw stack traces only|Hide the risk|List every internal class name|Translate engineering detail into decision-relevant consequences.
What is a good way to ask a high-quality question?|Provide context, describe uncertainty and ask a specific question|Ask "explain everything"|Share confidential information unnecessarily|Ask without showing the intended outcome|Specific questions get more useful answers.
How should you respond when a user reports a bug?|Acknowledge impact, gather reproduction details and follow up|Immediately blame the device|Promise resolution before investigating|Dismiss the report|Respect the report and gather enough evidence for repair.
What is psychological safety on a team?|People can speak up about mistakes and concerns without fear of humiliation|No accountability for outcomes|Everyone must always agree|No critical feedback|Safety enables learning and honest discussion alongside standards.
When do you need an escalation?|When a risk or blocker exceeds your ability/authority and needs a decision|For every small inconvenience|Only after a major failure|Never|Good escalation states impact, options and a clear ask.
What does a concise written update avoid?|Unnecessary background that obscures the main point|All useful evidence|Every date and owner|All uncertainty|Concise does not mean vague; include what changes the decision.
What is an effective negotiation approach?|Understand interests and explore mutually useful options|Assume zero-sum before discussion|Hide all constraints|Attack the person|Separate positions from underlying interests.
How can you make an explanation clearer?|Use a concrete example and check understanding|Add jargon until it sounds advanced|Repeat the same wording louder|Skip the listener's context|Examples connect abstractions to usable understanding.
What is a useful professional apology?|Acknowledge impact, take responsibility and explain corrective action|Offer excuses without owning the issue|Overpromise a guarantee|Apologize for the other person's emotions only|A good apology restores clarity and trust through action.
Which instruction is clearest for a handoff?|Describe current state, next action, risks and verification steps|Say "continue where I left off"|Share an unrelated personal story|Leave the recipient to infer all details|Good handoffs reduce dependency on hidden context.
How should you present a choice to a manager?|Recommend an option with reasoning and key trade-offs|Present ten options without evaluation|Hide the alternatives|Assert there are no downsides|A decision-ready update clarifies what you need approved.
What is the best way to build credibility over time?|Make realistic commitments and reliably follow through|Always say yes|Hide delays|Use increasingly elaborate language|Credibility grows through consistent evidence, communication and ownership.
What is a productive way to conduct a disagreement?|Restate the shared objective and evaluate evidence|Try to win at all costs|Focus on hierarchy instead of the issue|Avoid discussing trade-offs|A shared goal reframes disagreement as problem-solving.
How can you make a weekly self-review useful?|Identify one win, one lesson and one specific adjustment|List only mistakes|Compare your life to everyone else's|Set dozens of unrelated goals|Reflection turns experience into changes you can actually apply.
`,
 business:`
Before building an MVP, what should you validate first?|A meaningful problem for a specific customer|The final logo|Every possible feature|A complex scaling architecture|Problem validation reduces the risk of building something nobody wants.
What is an MVP?|The smallest product that tests a meaningful hypothesis|A low-quality full product|The maximum number of features|A pitch deck only|An MVP is a learning instrument, not simply an unfinished product.
Which interview question is least leading?|Tell me about the last time you faced this problem|Wouldn't our amazing solution help you?|Would you buy this tomorrow?|Isn't this your biggest problem?|Ask for concrete past behavior instead of hypothetical agreement.
What is a target customer segment?|A group with similar needs and buying behavior|Everyone on the internet|Only your friends|A database table|Specific segments help tailor value and reach.
What is product-market fit?|A product reliably satisfying a real market's needs|A visually perfect landing page|A large number of features|A single positive comment|Look for sustained usage, retention and willingness to pay.
What does CAC stand for?|Customer acquisition cost|Current annual cash|Customer account count only|Code architecture complexity|CAC estimates the cost to acquire a customer.
What does retention measure?|Users continuing to use or return to a product|Only initial signups|Number of social posts|The size of the repository|Retention helps distinguish sustained value from acquisition spikes.
What is a conversion rate?|Fraction of a defined audience completing a target action|Total revenue regardless of users|Profit margin by definition|Server uptime|Define the denominator and action before comparing conversion.
What is a value proposition?|A clear reason a customer benefits from choosing your product|A list of every feature|Only a slogan|A database schema|It articulates outcome and differentiation for a specific customer.
What is a pricing experiment designed to learn?|Willingness to pay and effects on behavior|A guarantee of maximum revenue|Every competitor's secret plans|Only website color preference|Test changes against observable customer behavior and constraints.
Why focus an early-stage startup on one beachhead segment?|Learn faster with a concentrated problem and audience|Guarantee no competition|Avoid speaking to users|Build every imaginable feature|Narrow scope enables clearer positioning and feedback.
What is a leading indicator?|An earlier signal that may predict a later outcome|Only a historical final result|A random metric|A guaranteed forecast|Useful leading indicators are validated against outcomes.
What is a lagging indicator?|A measure of outcomes after they occur|A promise about future sales|An action checklist only|An immediate hypothesis|Revenue and churn are examples of outcomes measured after activity.
What is cash runway?|Estimated time until available cash runs out at a given burn rate|The amount of server latency|Annual user count|A guaranteed financing round|Divide usable cash by expected net burn, adapting for changes.
What is gross margin?|Revenue minus direct cost of delivering goods/services, as a share of revenue|Total users divided by spend|All revenue without expenses|Employee count|Gross margin captures direct delivery economics before many operating costs.
Why track cost per AI request?|Understand unit economics and avoid surprise usage costs|Guarantee model accuracy|Measure only design quality|Replace all provider monitoring|Per-request costs affect margins and pricing.
What is a moat?|A durable advantage that makes a business difficult to imitate|A temporary feature announcement|A logo color|A single viral post|Examples can include switching costs, network effects and differentiated capabilities.
What is a distribution channel?|A way to reach and acquire customers|A database replication host|Every internal sales document|A user interface theme|Channels connect the product to its market.
What is a useful product analytics event?|A clearly defined user action tied to a meaningful question|Every private keystroke|Random events with no purpose|A customer's full password|Collect only what is needed and respect privacy.
What is a churn rate?|A proportion of customers or subscribers who leave in a period|The number of new commits|The total sales lifetime|A rate of model training|Churn helps assess recurring-business retention.
What is an A/B test?|Compare variants using controlled assignment and metrics|Ask only your favorite users|Change all variables and infer the cause|Guarantee a statistically significant result|Controlled comparison reduces confounding.
Why set a success criterion before a product experiment?|Reduce hindsight bias and make decisions actionable|Ensure the result is positive|Avoid learning from failure|Remove the need for measurement|Define what evidence would support continuation or change.
What is a pivot?|A substantial course change based on learning|A minor CSS change only|A guaranteed path to profitability|An automatic response to every complaint|Pivots revise a hypothesis, not merely abandon work impulsively.
How can a solo founder reduce early risk?|Use small reversible experiments and verify demand|Build a costly enterprise stack immediately|Ignore finances|Wait for perfection|Learning cheaply preserves scarce time and resources.
What is a manual concierge MVP?|Deliver value partly by hand to learn the process|A finished automated system|An app with no users|A guarantee of scalable margins|Manual service can reveal which steps deserve automation.
Why map the user's workflow before adding AI?|Identify real bottlenecks and required safeguards|Replace all humans by default|Avoid customer discovery|Guarantee model accuracy|AI should improve a measurable workflow rather than add novelty alone.
What is a competitive advantage of reliability?|Customers can depend on the outcome|The product never needs updates|The app must have every feature|Reliability removes all costs|Trust and consistent outcomes can differentiate a product.
What is a switching cost?|Effort or cost of moving from one solution to another|Only the subscription fee|A database query|A marketing impression|Migration, training and process changes can make switching harder.
What does time-to-value measure?|How quickly a customer experiences the product's intended benefit|Time to write every feature|Time until a team meeting|Only server response time|Reducing unnecessary steps improves the first useful experience.
What is a good startup learning loop?|Hypothesis, small experiment, evidence, decision|Build, hope, wait, repeat|Only collect compliments|Never change the product|Rapid evidence-based iteration helps identify what actually matters.
`};
const choices=Object.keys(topics).filter(t=>t!=='mixed');
const dayNow=(now=Date.now())=>new Date(Number(now)+330*60e3).toISOString().slice(0,10);
const offset=day=>Math.floor((Date.parse(day+'T00:00:00Z')-Date.parse(START+'T00:00:00Z'))/DAY);
const validDay=day=>typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day;
const normalizeTopic=t=>Object.hasOwn(topics,t)?t:'ai';
function shuffleOptions(correct,wrong,seed){
 const options=[correct,...wrong].map((x,i)=>({text:String(x),correct:i===0}));
 // Seeded Fisher-Yates; answer position varies but stays identical on every device.
 let n=(seed+1234567)>>>0;
 for(let i=options.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[options[i],options[j]]=[options[j],options[i]]}
 return options;
}
function aptitude(day){
 const d=Math.max(0,offset(day)),k=Math.floor(d/6),n=40+((k*13)%111),p=5+((k*7)%16),a=2+(k%10),b=3+((k*3)%11);
 let prompt,answer,wrong,explanation;
 switch(d%6){
  case 0:{const base=20*n,delta=base*p/100;prompt='A product costs ₹'+base+'. Its price increases by '+p+'%. What is the new price?';answer=base+delta;wrong=[base-delta,base+2*delta,base+p];explanation='Increase = '+base+' × '+p+'/100 = ₹'+delta+'. Add it to the original price.';break;}
  case 1:{const red=a,blue=b;prompt='A bag has '+red+' red and '+blue+' blue balls. One is drawn uniformly. What is the probability of red?';answer=red+'/'+(red+blue);wrong=[blue+'/'+(red+blue),red+'/'+blue,red+'/'+(red+blue+1)].filter(x=>x!==answer);if(wrong.length<3)wrong.push('1/'+(red+blue+1));explanation='Favorable outcomes / all outcomes = '+answer+'.';break;}
  case 2:{const speed=30+2*n,hrs=a;prompt='A vehicle travels steadily at '+speed+' km/h for '+hrs+' hours. How far does it travel?';answer=speed*hrs;wrong=[speed+hrs,speed*(hrs+1),speed*(hrs-1)];explanation='Distance = speed × time = '+speed+' × '+hrs+' = '+answer+' km.';break;}
  case 3:{const x=3*n+ySafe(k);prompt='The mean of four numbers is '+x+'. Three numbers are '+(x-4)+', '+(x+2)+', and '+(x+7)+'. Find the fourth.';answer=x-5;wrong=[x-3,x,x+5];explanation='Total = '+x+' × 4. Subtract the three known numbers to get '+answer+'.';break;}
  case 4:{const x=n+10,r=a+2;prompt='What comes next in this arithmetic sequence? '+[x,x+r,x+2*r,x+3*r].join(', ')+'…';answer=x+4*r;wrong=[x+5*r,x+4*r+1,x+3*r-1];explanation='The common difference is '+r+'. Add it to the last term.';break;}
  default:{const principal=n*100,rate=p,years=a;prompt='At '+rate+'% simple annual interest, how much interest is earned on ₹'+principal+' in '+years+' years?';answer=principal*rate*years/100;wrong=[principal*rate/100,principal*rate*(years+1)/100,principal+principal*rate*years/100];explanation='Simple interest = principal × rate × time / 100 = ₹'+answer+'.';}
 }
 const values=[...new Set(wrong.map(String).filter(x=>x!==String(answer)))];while(values.length<3){const v=String(Number(answer)||n)+' + '+(values.length+1);if(!values.includes(v))values.push(v)}
 return {id:'aptitude:'+day,topic:'aptitude',prompt,options:shuffleOptions(answer,values.slice(0,3),d),explanation};
}
function ySafe(k){return k%7}
function bankQuestion(topic,index,seed){
 const lines=banks[topic].trim().split('\n');const j=((index%lines.length)+lines.length)%lines.length;
 const [prompt,answer,a,b,c,explanation]=lines[j].split('|');
 return {id:topic+':'+j,topic,prompt,options:shuffleOptions(answer,[a,b,c],seed),explanation};
}
function question(day,selected){
 if(!validDay(day))throw Error('Invalid challenge date.');
 const d=Math.max(0,offset(day)),topic=normalizeTopic(selected),actual=topic==='mixed'?choices[d%choices.length]:topic;
 return actual==='aptitude'?aptitude(day):bankQuestion(actual,topic==='mixed'?Math.floor(d/choices.length):d,d);
}
function questionForRecord(day,record){
 if(!validDay(day)||!record)return null;
 const d=Math.max(0,offset(day)),[topic,index]=String(record.id||'').split(':');
 if(topic==='aptitude'&&index===day)return aptitude(day);
 if(Object.hasOwn(banks,topic)&&/^\d+$/.test(index)&&Number(index)<banks[topic].trim().split('\n').length)return bankQuestion(topic,Number(index),d);
 return null;
}
function stats(answers,day){
 const dates=Object.keys(answers||{}).filter(d=>validDay(d)&&d>=START&&d<=day).sort();
 let streak=0,cursor=offset(day);if(!answers[day])cursor--;
 while(cursor>=0&&answers[new Date(Date.parse(START+'T00:00:00Z')+cursor*DAY).toISOString().slice(0,10)]){streak++;cursor--}
 const correct=dates.filter(d=>answers[d].correct===true).length;
 return {answered:dates.length,correct,streak,accuracy:dates.length?Math.round(correct/dates.length*100):0};
}
globalThis.ForwardQuestions=Object.freeze({START,topics,dayNow,validDay,normalizeTopic,question,questionForRecord,stats,bankCounts:()=>Object.fromEntries(Object.entries(banks).map(([k,v])=>[k,v.trim().split('\n').length]))});
})();
