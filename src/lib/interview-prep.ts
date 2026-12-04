export const QUESTION_CATEGORIES = [
  "Projects & Architecture",
  "Technical Skills",
  "Experience & Impact",
  "Behavioral / Gap Probes",
] as const;

export type QuestionCategory = (typeof QUESTION_CATEGORIES)[number];

export interface ResumeQuestion {
  id: string;
  category: QuestionCategory;
  question: string;
  resume_reference: string;
  how_to_answer: string;
}

export const CORE_SUBJECTS = [
  "DSA",
  "OOPs",
  "DBMS",
  "Operating Systems",
  "Computer Networks",
  "System Design",
  "HR & Behavioral",
] as const;

export type CoreSubject = (typeof CORE_SUBJECTS)[number];

export interface CoreNoteItem {
  id: string;
  subject: CoreSubject;
  topic: string;
  question: string;
  answer: string;
}

export type MockMode = "Resume-Based" | "Job Description (JD)-Based" | "Combined";
export type MockDifficulty = "Entry / Fresher" | "Mid-Level" | "Senior";

export interface MockScorecard {
  score: number;
  what_went_well: string[];
  missing_key_points: string[];
  sample_answer: string;
  usedFallback?: boolean;
}

export const SAMPLE_RESUME_QUESTIONS: ResumeQuestion[] = [
  {
    id: "sample-proj-1",
    category: "Projects & Architecture",
    question:
      "Walk me through the end-to-end architecture of your flagship full-stack project. Why did you choose that specific database and state management approach?",
    resume_reference: "Full-Stack Web Application · React, TypeScript, PostgreSQL",
    how_to_answer:
      "Use a top-down structure: Problem -> Architecture (client, API, DB) -> Trade-offs. Explain why you chose relational vs. NoSQL, how you handled caching or auth, and one bottleneck you would redesign at 10x scale.",
  },
  {
    id: "sample-proj-2",
    category: "Projects & Architecture",
    question:
      "In your real-time or API-driven project, how did you handle error states, retries, and latency spikes under concurrent load?",
    resume_reference: "REST / Realtime API Integration & Error Handling",
    how_to_answer:
      "Highlight concrete mechanisms: exponential backoff, idempotency keys, optimistic UI updates, or rate limiting. Mention a specific bug or edge case you caught during testing.",
  },
  {
    id: "sample-proj-3",
    category: "Projects & Architecture",
    question:
      "If you had to split your main project into microservices or scale it to 100k daily active users tomorrow, what would break first?",
    resume_reference: "Capstone / Portfolio Project Scalability",
    how_to_answer:
      "Point to database connection pooling, N+1 queries, unindexed reads, or single-instance memory state. Propose pragmatic fixes first (read replicas, Redis cache, CDN) before over-engineering.",
  },
  {
    id: "sample-tech-1",
    category: "Technical Skills",
    question:
      "You list React and TypeScript on your resume. How do you prevent unnecessary re-renders in complex data-heavy views, and how do you type async API responses safely?",
    resume_reference: "Skills: React, TypeScript, State Management",
    how_to_answer:
      "Discuss profiling with React DevTools before memoizing (`useMemo`/`useCallback`), keeping state colocalized, and validating external API payloads with Zod or discriminated unions instead of `any`.",
  },
  {
    id: "sample-tech-2",
    category: "Technical Skills",
    question:
      "Explain how you optimize a slow SQL query in PostgreSQL or MySQL. What indexes would you add, and when can an index actually hurt performance?",
    resume_reference: "Skills: SQL, PostgreSQL, Database Optimization",
    how_to_answer:
      "Mention `EXPLAIN ANALYZE`, B-tree vs. composite index column order, avoiding `SELECT *`, and note that excessive indexes slow down `INSERT`/`UPDATE`/`DELETE` writes and consume memory.",
  },
  {
    id: "sample-tech-3",
    category: "Technical Skills",
    question:
      "How does authentication and authorization work in your apps? Why choose JWTs vs. server-side sessions, and where do you store tokens?",
    resume_reference: "Skills: Auth, REST APIs, Security",
    how_to_answer:
      "Compare stateless JWTs with revocable session cookies. Emphasize `HttpOnly`, `Secure`, `SameSite` cookies to mitigate XSS, and role-based access checks enforced on the server/DB (RLS).",
  },
  {
    id: "sample-exp-1",
    category: "Experience & Impact",
    question:
      "Tell me about the most measurable impact you delivered during your internship or team project. How did you validate that your change actually worked?",
    resume_reference: "Software Engineering Internship / Team Delivery",
    how_to_answer:
      "Use STAR (Situation, Task, Action, Result). Anchor the Result in a concrete metric—load time reduced by 35%, manual QA time cut in half, or fewer production errors—and explain how you measured it.",
  },
  {
    id: "sample-exp-2",
    category: "Experience & Impact",
    question:
      "Describe a production bug or failing deployment you helped debug. What was the root cause, and what safeguard did you put in place afterward?",
    resume_reference: "Debugging, Testing & CI/CD Workflow",
    how_to_answer:
      "Walk through your debugging steps: reproducing locally, checking logs/network traces, isolating the root cause, shipping the fix, and adding a regression test or type check so it never recurs.",
  },
  {
    id: "sample-exp-3",
    category: "Experience & Impact",
    question:
      "How did you collaborate with designers, PMs, or senior engineers when requirements were ambiguous or changed mid-sprint?",
    resume_reference: "Cross-functional Agile / Sprint Collaboration",
    how_to_answer:
      "Show ownership via STAR: clarify acceptance criteria early, propose a scoped MVP with trade-offs, communicate blockers proactively, and deliver iteratively.",
  },
  {
    id: "sample-beh-1",
    category: "Behavioral / Gap Probes",
    question:
      "I notice your resume focuses heavily on frontend/backend—how comfortable are you owning the other side of the stack or learning an unfamiliar tool on the job?",
    resume_reference: "Stack Breadth & Learning Agility Probe",
    how_to_answer:
      "Acknowledge your primary strength honestly, then give a concrete example where you ramped up quickly on an unfamiliar technology (e.g., Docker, SQL migrations, or cloud deployment) to ship a feature.",
  },
  {
    id: "sample-beh-2",
    category: "Behavioral / Gap Probes",
    question:
      "Tell me about a time you disagreed with a teammate's technical approach. How did you resolve it without slowing down delivery?",
    resume_reference: "Teamwork & Technical Decision-Making",
    how_to_answer:
      "Use STAR focusing on data over ego: listen to their constraints, benchmark or prototype both options, align on team priorities (maintainability vs. speed), and commit once decided.",
  },
  {
    id: "sample-beh-3",
    category: "Behavioral / Gap Probes",
    question:
      "Looking at your timeline, what motivated your transition or focus toward this target role, and what is the biggest skill gap you are actively closing right now?",
    resume_reference: "Career Trajectory & Self-Awareness Probe",
    how_to_answer:
      "Connect your past projects to the target role's problems, name one genuine growth area (e.g., distributed systems or automated testing), and show concrete steps you are taking to master it.",
  },
];

export const CORE_NOTES_DATA: CoreNoteItem[] = [
  // DSA (9)
  {
    id: "dsa-1",
    subject: "DSA",
    topic: "Time & Space Complexity",
    question: "What is the difference between O(n log n) and O(n²) in practice, and when is O(n²) acceptable?",
    answer:
      "O(n log n) scales gracefully to millions of elements (e.g., Merge Sort), whereas O(n²) degrades rapidly above ~10k items. O(n²) is acceptable for tiny inputs (n < 50) or nearly sorted arrays where Insertion Sort has low overhead.",
  },
  {
    id: "dsa-2",
    subject: "DSA",
    topic: "Hash Maps",
    question: "How does a Hash Map achieve O(1) average lookup, and what happens during collisions?",
    answer:
      "A hash function maps keys to array bucket indices for direct O(1) access. Collisions are resolved via chaining (linked lists/trees per bucket) or open addressing, degrading worst-case lookup to O(n) if load factor spikes.",
  },
  {
    id: "dsa-3",
    subject: "DSA",
    topic: "Arrays vs Linked Lists",
    question: "When should you prefer an Array/Dynamic Array over a Linked List?",
    answer:
      "Arrays offer O(1) random access and superior CPU cache locality due to contiguous memory. Linked Lists only win when you have a direct node pointer and need O(1) middle insertions/deletions without shifting elements.",
  },
  {
    id: "dsa-4",
    subject: "DSA",
    topic: "Two Pointers & Sliding Window",
    question: "When do you apply the Sliding Window pattern vs. Two Pointers?",
    answer:
      "Use Sliding Window for contiguous subarray/substring problems (longest/shortest/sum) by expanding and shrinking bounds in O(n). Use Two Pointers on sorted arrays or linked lists to find pairs, cycles, or partitions in O(1) extra space.",
  },
  {
    id: "dsa-5",
    subject: "DSA",
    topic: "BFS vs DFS",
    question: "How do you decide between Breadth-First Search (BFS) and Depth-First Search (DFS)?",
    answer:
      "Use BFS (queue) to find the shortest path in unweighted graphs or level-order tree traversals. Use DFS (recursion/stack) for cycle detection, topological sorting, path existence, and backtracking problems.",
  },
  {
    id: "dsa-6",
    subject: "DSA",
    topic: "Heaps & Priority Queues",
    question: "Why is a Min/Max Heap ideal for Top-K or streaming median problems?",
    answer:
      "A binary heap gives O(1) access to the min/max element and O(log k) insertion/removal. Maintaining a size-k heap solves Top-K problems in O(n log k) time without sorting the entire dataset.",
  },
  {
    id: "dsa-7",
    subject: "DSA",
    topic: "Binary Search",
    question: "Beyond sorted arrays, where else can Binary Search be applied?",
    answer:
      "Binary Search applies to any monotonic predicate ('Binary Search on Answer'), such as finding the minimum capacity to ship packages or the peak element in a bitonic array in O(log n) steps.",
  },
  {
    id: "dsa-8",
    subject: "DSA",
    topic: "Dynamic Programming",
    question: "What are the two properties required for Dynamic Programming, and how do Memoization and Tabulation differ?",
    answer:
      "DP requires overlapping subproblems and optimal substructure. Memoization is top-down recursion with caching (only computes needed states), while Tabulation is bottom-up iteration that avoids recursion stack overflow.",
  },
  {
    id: "dsa-9",
    subject: "DSA",
    topic: "Tries (Prefix Trees)",
    question: "Why use a Trie instead of a Hash Map for autocomplete or prefix search?",
    answer:
      "A Trie stores characters along shared prefixes, enabling O(L) prefix lookups (where L is word length) and lexicographical traversal. A Hash Map requires scanning all keys to find matching prefixes.",
  },

  // OOPs (8)
  {
    id: "oops-1",
    subject: "OOPs",
    topic: "Four Pillars",
    question: "Summarize the four pillars of OOP in one crisp interview pitch.",
    answer:
      "Encapsulation bundles data and methods while hiding internal state; Abstraction exposes only essential interfaces; Inheritance reuses and extends behavior; Polymorphism lets different types respond to the same interface.",
  },
  {
    id: "oops-2",
    subject: "OOPs",
    topic: "Polymorphism",
    question: "What is the difference between compile-time and runtime polymorphism?",
    answer:
      "Compile-time polymorphism (method overloading) resolves which method to call at compile time based on parameter signatures. Runtime polymorphism (method overriding via virtual dispatch) resolves the call at runtime based on the actual object instance.",
  },
  {
    id: "oops-3",
    subject: "OOPs",
    topic: "Abstract Class vs Interface",
    question: "When should you use an Interface vs. an Abstract Class?",
    answer:
      "Use an Interface to define a capability contract across unrelated classes (supports multiple inheritance). Use an Abstract Class when closely related classes share common state, constructors, and partial implementation.",
  },
  {
    id: "oops-4",
    subject: "OOPs",
    topic: "Composition over Inheritance",
    question: "Why do senior engineers prefer composition over inheritance?",
    answer:
      "Inheritance creates tight coupling and fragile base-class hierarchies. Composition ('has-a') lets you swap behaviors at runtime via injected dependencies, making code easier to test and extend.",
  },
  {
    id: "oops-5",
    subject: "OOPs",
    topic: "SOLID Principles",
    question: "Explain the Single Responsibility and Dependency Inversion principles.",
    answer:
      "Single Responsibility means a class should have only one reason to change. Dependency Inversion states that high-level modules should depend on abstractions (interfaces), not concrete low-level implementations.",
  },
  {
    id: "oops-6",
    subject: "OOPs",
    topic: "Encapsulation vs Abstraction",
    question: "How is Encapsulation different from Abstraction?",
    answer:
      "Encapsulation is the implementation mechanism of wrapping data with private fields and controlled getters/setters. Abstraction is the design-level concept of hiding complexity and exposing only what the caller needs.",
  },
  {
    id: "oops-7",
    subject: "OOPs",
    topic: "Design Patterns",
    question: "Name three practical design patterns and when you would use each.",
    answer:
      "Factory encapsulates object creation logic; Strategy swaps algorithms at runtime (e.g., payment providers); Observer decouples event producers from subscribers (e.g., UI state updates or webhooks).",
  },
  {
    id: "oops-8",
    subject: "OOPs",
    topic: "Shallow vs Deep Copy",
    question: "What is the difference between a shallow copy and a deep copy?",
    answer:
      "A shallow copy duplicates top-level fields but shares references to nested objects, so mutating a nested object affects both copies. A deep copy recursively clones all nested objects so they are completely independent.",
  },

  // DBMS (9)
  {
    id: "dbms-1",
    subject: "DBMS",
    topic: "ACID Properties",
    question: "What do the four ACID properties guarantee in a database transaction?",
    answer:
      "Atomicity (all-or-nothing execution), Consistency (valid state transitions preserving constraints), Isolation (concurrent transactions don't corrupt each other), and Durability (committed data survives crashes).",
  },
  {
    id: "dbms-2",
    subject: "DBMS",
    topic: "Indexing",
    question: "How does a B-Tree index speed up reads, and what is its trade-off?",
    answer:
      "A B-Tree keeps keys sorted in balanced nodes, reducing lookups and range scans from O(n) full-table scans to O(log n). The trade-off is extra disk/memory usage and slower writes since indexes must be updated on every insert/update.",
  },
  {
    id: "dbms-3",
    subject: "DBMS",
    topic: "Normalization",
    question: "What is Normalization (1NF, 2NF, 3NF), and when would you intentionally denormalize?",
    answer:
      "Normalization eliminates data redundancy and update anomalies by splitting tables (1NF atomic values, 2NF no partial dependencies, 3NF no transitive dependencies). You denormalize in read-heavy analytics or caching layers to avoid expensive multi-table joins.",
  },
  {
    id: "dbms-4",
    subject: "DBMS",
    topic: "SQL Joins",
    question: "Contrast INNER JOIN, LEFT JOIN, and FULL OUTER JOIN.",
    answer:
      "INNER JOIN returns only rows with matching keys in both tables. LEFT JOIN keeps all rows from the left table (filling NULLs when right has no match), while FULL OUTER JOIN keeps all rows from both tables.",
  },
  {
    id: "dbms-5",
    subject: "DBMS",
    topic: "SQL vs NoSQL",
    question: "How do you choose between a SQL (relational) and NoSQL database?",
    answer:
      "Choose SQL (PostgreSQL) for structured schemas, complex joins, and strong ACID transactions. Choose NoSQL (MongoDB, DynamoDB, Redis) for flexible schemas, ultra-low-latency key-value lookups, or massive horizontal write scaling.",
  },
  {
    id: "dbms-6",
    subject: "DBMS",
    topic: "Isolation Levels",
    question: "What concurrency anomalies do Isolation Levels prevent?",
    answer:
      "Read Committed prevents dirty reads; Repeatable Read prevents non-repeatable reads; Serializable prevents phantom reads by enforcing strict serial equivalence at the cost of higher lock contention.",
  },
  {
    id: "dbms-7",
    subject: "DBMS",
    topic: "N+1 Query Problem",
    question: "What is the N+1 query problem and how do you fix it?",
    answer:
      "It occurs when code executes 1 query for N parent records and then N separate queries for each child record. Fix it with eager loading (`JOIN`), `IN (...)` batch queries, or DataLoader batching.",
  },
  {
    id: "dbms-8",
    subject: "DBMS",
    topic: "Clustered vs Non-Clustered Index",
    question: "What is the difference between a Clustered and Non-Clustered index?",
    answer:
      "A Clustered index determines the physical sort order of rows on disk (so a table can have only one). A Non-Clustered index stores a separate sorted structure with pointers back to the actual table rows.",
  },
  {
    id: "dbms-9",
    subject: "DBMS",
    topic: "Transactions & Deadlocks",
    question: "How do databases detect and resolve deadlocks between transactions?",
    answer:
      "Databases build a wait-for graph to detect cycles between locked transactions. Once detected, the engine aborts and rolls back the cheapest 'victim' transaction so the others can proceed.",
  },

  // Operating Systems (8)
  {
    id: "os-1",
    subject: "Operating Systems",
    topic: "Process vs Thread",
    question: "What is the key difference between a Process and a Thread?",
    answer:
      "A Process is an independent program with its own isolated virtual memory space. Threads are lightweight execution units inside a process that share heap/code memory while keeping separate stacks and registers.",
  },
  {
    id: "os-2",
    subject: "Operating Systems",
    topic: "Deadlock Conditions",
    question: "What are the four Coffman conditions required for a Deadlock?",
    answer:
      "Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Breaking any single condition (such as enforcing a global lock acquisition order) prevents deadlocks.",
  },
  {
    id: "os-3",
    subject: "Operating Systems",
    topic: "Virtual Memory & Paging",
    question: "Why do operating systems use Virtual Memory and Paging?",
    answer:
      "Virtual Memory isolates processes and lets them use more address space than physical RAM by mapping virtual pages to physical frames via page tables, swapping inactive pages to disk.",
  },
  {
    id: "os-4",
    subject: "Operating Systems",
    topic: "Context Switching",
    question: "What happens during a Context Switch, and why is it expensive?",
    answer:
      "The OS saves the current thread/process registers and program counter into its PCB/TCB and loads the next one. Switching processes is costlier than threads because it flushes or switches the TLB/memory address space.",
  },
  {
    id: "os-5",
    subject: "Operating Systems",
    topic: "Mutex vs Semaphore",
    question: "How does a Mutex differ from a Semaphore?",
    answer:
      "A Mutex is a locking mechanism with ownership—only the thread that acquired it can release it. A Semaphore is a signaling counter (binary or counting) that allows up to N threads to access a resource or signal across threads.",
  },
  {
    id: "os-6",
    subject: "Operating Systems",
    topic: "CPU Scheduling",
    question: "Compare Round Robin and Shortest Job First (SJF) scheduling.",
    answer:
      "SJF minimizes average waiting time by running the shortest burst first, but can starve long jobs. Round Robin gives every ready task a fixed time quantum, ensuring fairness and responsive interactive systems.",
  },
  {
    id: "os-7",
    subject: "Operating Systems",
    topic: "Thrashing",
    question: "What is Thrashing and how can the OS mitigate it?",
    answer:
      "Thrashing happens when the system spends more time swapping pages between RAM and disk than executing instructions due to insufficient working-set memory. Mitigate it by reducing multiprogramming degree or adding RAM.",
  },
  {
    id: "os-8",
    subject: "Operating Systems",
    topic: "Concurrency vs Parallelism",
    question: "What is the difference between Concurrency and Parallelism?",
    answer:
      "Concurrency is structuring a program to deal with multiple tasks making progress via interleaving (even on one core). Parallelism is executing multiple tasks simultaneously on multiple CPU cores.",
  },

  // Computer Networks (8)
  {
    id: "cn-1",
    subject: "Computer Networks",
    topic: "TCP vs UDP",
    question: "When would you choose TCP over UDP, and vice versa?",
    answer:
      "TCP provides reliable, ordered, congestion-controlled delivery (HTTP, databases, file transfers). UDP is connectionless with minimal overhead, ideal for real-time video, gaming, and DNS where low latency beats retransmission.",
  },
  {
    id: "cn-2",
    subject: "Computer Networks",
    topic: "HTTPS & TLS",
    question: "How does HTTPS secure data during the TLS handshake?",
    answer:
      "The client verifies the server's X.509 certificate, uses asymmetric cryptography (e.g., ECDHE) to safely agree on a shared session key, and then encrypts all application traffic with fast symmetric encryption (AES-GCM).",
  },
  {
    id: "cn-3",
    subject: "Computer Networks",
    topic: "URL to Page Load",
    question: "What happens step-by-step when you type a URL in the browser?",
    answer:
      "The browser resolves the IP via DNS, opens a TCP connection and TLS handshake, sends an HTTP request, and receives HTML/CSS/JS to parse the DOM/CSSOM and render pixels.",
  },
  {
    id: "cn-4",
    subject: "Computer Networks",
    topic: "HTTP Status Codes",
    question: "What do 2xx, 3xx, 4xx, and 5xx HTTP status codes represent?",
    answer:
      "2xx indicates success (200 OK, 201 Created); 3xx indicates redirects (301/302); 4xx indicates client errors (401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Rate Limited); 5xx indicates server failures (500/502/503).",
  },
  {
    id: "cn-5",
    subject: "Computer Networks",
    topic: "CORS",
    question: "What is CORS and why do browsers enforce it?",
    answer:
      "Cross-Origin Resource Sharing (CORS) is a browser security policy controlling whether a script on Origin A can read responses from Origin B. Servers opt in via `Access-Control-Allow-Origin` headers, and browsers send `OPTIONS` preflight checks for non-simple requests.",
  },
  {
    id: "cn-6",
    subject: "Computer Networks",
    topic: "REST vs WebSockets",
    question: "When should you use WebSockets or Server-Sent Events instead of REST?",
    answer:
      "Use REST for standard request-response CRUD operations. Use WebSockets for full-duplex, low-latency bidirectional messaging (chat, multiplayer) and SSE for lightweight server-to-client streaming.",
  },
  {
    id: "cn-7",
    subject: "Computer Networks",
    topic: "DNS Resolution",
    question: "How does DNS resolution work from browser cache to authoritative nameserver?",
    answer:
      "The lookup checks browser/OS cache, then the ISP recursive resolver, which queries Root -> TLD (.com) -> Authoritative nameserver to return the target IP address with a TTL.",
  },
  {
    id: "cn-8",
    subject: "Computer Networks",
    topic: "TCP 3-Way Handshake",
    question: "Describe the TCP 3-way handshake.",
    answer:
      "The client sends SYN with an initial sequence number, the server replies with SYN-ACK acknowledging it, and the client sends ACK—establishing synchronized sequence numbers before data flows.",
  },

  // System Design (8)
  {
    id: "sd-1",
    subject: "System Design",
    topic: "Load Balancing",
    question: "What does a Load Balancer do, and what algorithms do they use?",
    answer:
      "A Load Balancer distributes incoming traffic across healthy backend servers to prevent single points of failure. Common algorithms include Round Robin, Least Connections, and Consistent Hashing for stateful caches.",
  },
  {
    id: "sd-2",
    subject: "System Design",
    topic: "Caching Strategies",
    question: "Compare Cache-Aside (Lazy Loading) vs. Write-Through caching.",
    answer:
      "In Cache-Aside, the app checks the cache first and populates it from the DB on a miss (resilient to cache failure, slight cold-start penalty). Write-Through updates cache and DB together, keeping data fresh at the cost of slower writes.",
  },
  {
    id: "sd-3",
    subject: "System Design",
    topic: "Database Sharding",
    question: "What is Horizontal Sharding, and what is its biggest challenge?",
    answer:
      "Sharding splits rows across multiple database instances by a shard key (e.g., `user_id`) to scale writes and storage. Its biggest challenges are cross-shard joins, hot-spot keys, and resharding without downtime.",
  },
  {
    id: "sd-4",
    subject: "System Design",
    topic: "CAP Theorem",
    question: "Explain the CAP Theorem in practical distributed systems.",
    answer:
      "During a network partition (P), a distributed data store must choose between Consistency (C: every read sees the latest write) and Availability (A: every request gets a non-error response). Most web systems tune per-operation trade-offs.",
  },
  {
    id: "sd-5",
    subject: "System Design",
    topic: "Message Queues",
    question: "Why introduce a Message Queue (Kafka, SQS, RabbitMQ) in a backend architecture?",
    answer:
      "Queues decouple producers from consumers, absorb traffic spikes (backpressure), and move slow work (emails, video encoding, AI jobs) off the synchronous API request path with retry guarantees.",
  },
  {
    id: "sd-6",
    subject: "System Design",
    topic: "Rate Limiting",
    question: "How would you design an API Rate Limiter?",
    answer:
      "Use a Token Bucket or Sliding Window Counter stored in Redis (via atomic Lua scripts) keyed by user ID or IP. Return HTTP `429 Too Many Requests` with `Retry-After` headers when limits are exceeded.",
  },
  {
    id: "sd-7",
    subject: "System Design",
    topic: "CDN",
    question: "How does a Content Delivery Network (CDN) improve latency and origin load?",
    answer:
      "A CDN caches static assets and edge responses on globally distributed PoPs close to users, cutting round-trip latency and shielding the origin server from redundant bandwidth.",
  },
  {
    id: "sd-8",
    subject: "System Design",
    topic: "Idempotency",
    question: "Why are Idempotency Keys critical for payment or order APIs?",
    answer:
      "Network retries can cause a client to send the same POST request twice. Storing a client-generated `Idempotency-Key` on the server ensures repeated requests return the original result without charging twice.",
  },

  // HR & Behavioral (8)
  {
    id: "hr-1",
    subject: "HR & Behavioral",
    topic: "Tell Me About Yourself",
    question: "How should you structure 'Tell me about yourself'?",
    answer:
      "Use Present -> Past -> Future in under 90 seconds: summarize your current role/skills, highlight 1–2 measurable past wins, and explain why this specific role and company are your logical next step.",
  },
  {
    id: "hr-2",
    subject: "HR & Behavioral",
    topic: "STAR Method",
    question: "What makes a STAR behavioral answer stand out to hiring managers?",
    answer:
      "Keep Situation and Task under 20% of your answer, spend 60% on your specific Action ('I' instead of 'we'), and close with a quantified Result or clear lesson learned.",
  },
  {
    id: "hr-3",
    subject: "HR & Behavioral",
    topic: "Handling Failure",
    question: "How do you answer 'Tell me about a time you made a mistake or failed'?",
    answer:
      "Pick a real technical or communication miss, take full ownership without blaming teammates, explain how you fixed the immediate issue, and highlight the process or test you added to prevent a repeat.",
  },
  {
    id: "hr-4",
    subject: "HR & Behavioral",
    topic: "Conflict Resolution",
    question: "How do you talk about a disagreement with a teammate or manager?",
    answer:
      "Frame it around shared goals and objective data rather than personalities. Show that you listened first, tested assumptions or compromised, and aligned behind the final decision.",
  },
  {
    id: "hr-5",
    subject: "HR & Behavioral",
    topic: "Greatest Weakness",
    question: "How do you answer 'What is your biggest weakness?' without sounding rehearsed?",
    answer:
      "Share a genuine, non-fatal growth area (e.g., over-polishing edge cases before shipping) and immediately pair it with the concrete habit you use today to manage it (time-boxing and early PR feedback).",
  },
  {
    id: "hr-6",
    subject: "HR & Behavioral",
    topic: "Tight Deadlines",
    question: "How do you handle competing priorities under a tight deadline?",
    answer:
      "Clarify business impact with stakeholders, cut non-essential scope into a fast follow-up, communicate trade-offs early, and protect core quality with automated checks.",
  },
  {
    id: "hr-7",
    subject: "HR & Behavioral",
    topic: "Why This Company",
    question: "How do you give a memorable answer to 'Why do you want to work here?'",
    answer:
      "Connect a specific product, engineering challenge, or scale milestone of the company to your own proven strengths—showing you researched them and can add value from week one.",
  },
  {
    id: "hr-8",
    subject: "HR & Behavioral",
    topic: "Questions for Interviewer",
    question: "What are the best questions to ask the interviewer at the end?",
    answer:
      "Ask what success looks like in the first 90 days, what technical bottleneck the team is tackling next quarter, and how they review code or mentor engineers.",
  },
];

const PRACTICED_KEY = "skillsync_practiced_resume_questions_v1";
const BOOKMARKED_NOTES_KEY = "skillsync_bookmarked_core_notes_v1";
const MOCK_HISTORY_KEY = "skillsync_mock_interview_history_v1";

export function loadPracticedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PRACTICED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function savePracticedIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRACTICED_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function loadBookmarkedNoteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKED_NOTES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveBookmarkedNoteIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOOKMARKED_NOTES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export interface MockHistoryEntry {
  id: string;
  date: string;
  mode: MockMode;
  difficulty: MockDifficulty;
  averageScore: number;
}

export function loadMockHistory(): MockHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MOCK_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMockHistoryEntry(entry: MockHistoryEntry) {
  if (typeof window === "undefined") return;
  try {
    const prev = loadMockHistory();
    const next = [entry, ...prev].slice(0, 10);
    window.localStorage.setItem(MOCK_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function extractResumeHighlights(resumeText: string): {
  skills: string[];
  lines: string[];
} {
  const knownSkills = [
    "React",
    "TypeScript",
    "JavaScript",
    "Next.js",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "SQL",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "Docker",
    "Kubernetes",
    "AWS",
    "Tailwind",
    "GraphQL",
    "REST",
    "Git",
    "FastAPI",
    "Django",
    "Spring Boot",
  ];
  const lower = resumeText.toLowerCase();
  const skills = knownSkills.filter((s) => lower.includes(s.toLowerCase()));
  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 25 && l.length < 180)
    .slice(0, 8);
  return { skills, lines };
}

export function generateFallbackResumeQuestions(resumeText: string): ResumeQuestion[] {
  const { skills, lines } = extractResumeHighlights(resumeText);
  const topSkillA = skills[0] || "your primary frontend/backend stack";
  const topSkillB = skills[1] || "databases and API design";
  const topSkillC = skills[2] || "testing and deployment";
  const refLine1 = lines[0] || `Resume mention: ${topSkillA} project implementation`;
  const refLine2 = lines[1] || `Resume mention: ${topSkillB} & system integration`;
  const refLine3 = lines[2] || `Resume mention: ${topSkillC} & team delivery`;

  return [
    {
      id: "fb-proj-1",
      category: "Projects & Architecture",
      question: `Looking at your resume (${refLine1.slice(0, 75)}...), how did you design the architecture and data flow?`,
      resume_reference: refLine1,
      how_to_answer:
        "Break down the client, API, and database layers. Explain one key architectural trade-off you made and how it would evolve at 10x traffic.",
    },
    {
      id: "fb-proj-2",
      category: "Projects & Architecture",
      question: `In your work involving ${topSkillA}, what was the trickiest edge case or performance bottleneck you encountered?`,
      resume_reference: `Project stack: ${topSkillA}`,
      how_to_answer:
        "Describe how you reproduced and profiled the issue, the exact fix you shipped, and how you verified the improvement.",
    },
    {
      id: "fb-proj-3",
      category: "Projects & Architecture",
      question: `How did you handle authentication, validation, and error recovery in the project referenced on your resume?`,
      resume_reference: refLine2,
      how_to_answer:
        "Cover input validation (e.g., schema checks), server-side auth enforcement, and graceful fallback UI/retry behavior.",
    },
    {
      id: "fb-tech-1",
      category: "Technical Skills",
      question: `Your resume highlights ${topSkillA}. What are its biggest pitfalls in production and how do you avoid them?`,
      resume_reference: `Listed Skill: ${topSkillA}`,
      how_to_answer:
        "Give 2–3 concrete engineering practices (e.g., type safety, avoiding unnecessary work/queries, clean abstractions) backed by a real example.",
    },
    {
      id: "fb-tech-2",
      category: "Technical Skills",
      question: `How do you design schemas, queries, or caching around ${topSkillB} to keep latency low?`,
      resume_reference: `Listed Skill: ${topSkillB}`,
      how_to_answer:
        "Discuss indexing, avoiding N+1 queries, pagination, and when to introduce a cache or read replica.",
    },
    {
      id: "fb-tech-3",
      category: "Technical Skills",
      question: `How have you used ${topSkillC} to improve reliability, developer velocity, or observability?`,
      resume_reference: `Listed Skill: ${topSkillC}`,
      how_to_answer:
        "Connect the tool to a concrete engineering outcome: faster builds, fewer regressions, or easier debugging.",
    },
    {
      id: "fb-exp-1",
      category: "Experience & Impact",
      question: `Walk me through the most impactful accomplishment on your resume (${refLine3.slice(0, 70)}...). How did you measure success?`,
      resume_reference: refLine3,
      how_to_answer:
        "Use STAR: Situation, Task, Action ('I built/refactored...'), and Result with a concrete metric or user outcome.",
    },
    {
      id: "fb-exp-2",
      category: "Experience & Impact",
      question: `Tell me about a time you inherited messy or undocumented code from your listed experience. How did you safely improve it?`,
      resume_reference: "Experience & Code Ownership",
      how_to_answer:
        "Explain how you added tests or logging first, refactored incrementally in small PRs, and avoided breaking existing users.",
    },
    {
      id: "fb-exp-3",
      category: "Experience & Impact",
      question: `Describe a deadline crunch from your resume experience where you had to cut scope or make a pragmatic trade-off.`,
      resume_reference: "Delivery & Prioritization",
      how_to_answer:
        "Use STAR to show stakeholder communication, prioritizing the core user path, and documenting tech debt for follow-up.",
    },
    {
      id: "fb-beh-1",
      category: "Behavioral / Gap Probes",
      question: `Which technology or domain in this target role is least represented on your resume, and how would you ramp up in your first 30 days?`,
      resume_reference: "Skill Coverage & Learning Agility",
      how_to_answer:
        "Be transparent about the gap, point to an analogous skill you already mastered quickly, and outline a 30-day learning + shipping plan.",
    },
    {
      id: "fb-beh-2",
      category: "Behavioral / Gap Probes",
      question: `Tell me about a code review or design disagreement with a peer. How did you handle feedback?`,
      resume_reference: "Collaboration & Engineering Culture",
      how_to_answer:
        "Use STAR: focus on objective criteria (readability, latency, maintainability), show openness to feedback, and explain the outcome.",
    },
    {
      id: "fb-beh-3",
      category: "Behavioral / Gap Probes",
      question: `Why does your resume story lead naturally to this role, and what kind of engineering problems energize you most?`,
      resume_reference: "Career Motivation & Fit",
      how_to_answer:
        "Tie your past projects and strengths directly to the team's mission and technical challenges.",
    },
  ];
}

export function generateFallbackMockQuestions(
  mode: MockMode,
  difficulty: MockDifficulty,
  resumeText?: string,
  jobDescription?: string,
): string[] {
  const { skills } = extractResumeHighlights(`${resumeText || ""} ${jobDescription || ""}`);
  const primarySkill = skills[0] || "your core programming language & framework";
  const secondarySkill = skills[1] || "databases and APIs";
  const levelHint =
    difficulty === "Senior"
      ? "architectural trade-offs, scalability, and mentorship"
      : difficulty === "Mid-Level"
        ? "system design, debugging, and independent ownership"
        : "fundamentals, clean code, and learning agility";

  if (mode === "Job Description (JD)-Based") {
    return [
      `Based on the job description, how would you approach building a core feature using ${primarySkill} while keeping ${levelHint} in mind?`,
      `This role emphasizes ${secondarySkill}. Walk me through how you would design a reliable data layer and handle failure cases.`,
      `Tell me about a time you debugged a tricky issue or bottleneck relevant to the responsibilities in this job description.`,
      `How would you prioritize competing tasks and ensure code quality (testing, reviews, monitoring) in your first 60 days in this role?`,
      `What part of this job description excites you most, and where do you see the steepest learning curve for yourself?`,
    ];
  }

  if (mode === "Combined") {
    return [
      `Connecting your resume experience with this JD: how does your past work with ${primarySkill} prepare you for the ${difficulty} expectations here?`,
      `Looking at both your background and the JD's focus on ${secondarySkill}, describe an end-to-end system or feature you designed and its biggest trade-off.`,
      `Where is the biggest gap between your current resume and this job description, and how would you close it quickly?`,
      `Share a STAR story from your resume that demonstrates ${levelHint} under a real deadline.`,
      `If you joined this team tomorrow, what is the first technical improvement or reliability safeguard you would look for?`,
    ];
  }

  return [
    `Walk me through the most complex project on your resume. Why did you choose ${primarySkill} and what would you change today?`,
    `In your resume work with ${secondarySkill}, how did you ensure data integrity, security, and good performance?`,
    `Tell me about a difficult bug or architectural mistake from your past experience and how you resolved it (STAR method).`,
    `At a ${difficulty} level, how do you approach testing, code reviews, and ${levelHint}?`,
    `What is a technical topic on your resume that you want to go deeper on next, and why?`,
  ];
}

export function evaluateFallbackMockAnswer(
  question: string,
  answer: string,
  difficulty: MockDifficulty,
): MockScorecard {
  const trimmed = answer.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const lower = trimmed.toLowerCase();

  const hasMetrics = /\d+%|\d+x|\d+\s*(ms|s|sec|seconds|users|requests|hours|days)/i.test(trimmed);
  const hasStructure =
    /(situation|task|action|result|first|second|because|trade-?off|therefore|impact)/i.test(lower);
  const hasTechDepth =
    /(api|database|sql|index|cache|redis|auth|test|latency|scale|component|state|error|retry|queue)/i.test(
      lower,
    );

  let score = 4;
  if (wordCount >= 25) score += 1;
  if (wordCount >= 60) score += 2;
  if (hasStructure) score += 1;
  if (hasTechDepth) score += 1;
  if (hasMetrics) score += 1;
  if (wordCount < 12) score = Math.min(score, 3);
  score = Math.max(1, Math.min(10, score));

  const what_went_well: string[] = [];
  if (wordCount >= 40) {
    what_went_well.push("Provided a detailed response with enough context to follow your reasoning.");
  } else {
    what_went_well.push("Kept the response direct and focused on the prompt.");
  }
  if (hasTechDepth) {
    what_went_well.push("Included concrete technical concepts and implementation details.");
  }
  if (hasMetrics || hasStructure) {
    what_went_well.push("Used clear structure or measurable outcomes to support your points.");
  }

  const missing_key_points: string[] = [];
  if (!hasMetrics) {
    missing_key_points.push("Add a concrete metric or observable outcome (e.g., latency, error rate, or time saved).");
  }
  if (!hasStructure) {
    missing_key_points.push("Structure the answer explicitly (STAR for behavioral, or Problem -> Trade-offs -> Solution for technical).");
  }
  if (wordCount < 45) {
    missing_key_points.push(`Elaborate more on the 'why' and trade-offs expected at the ${difficulty} level.`);
  }
  if (missing_key_points.length === 0) {
    missing_key_points.push("Mention one alternative approach you considered and why you rejected it.");
  }

  const sample_answer = `In my previous project, I faced a challenge directly related to "${question.slice(0, 70)}...". First, I clarified the constraints and profiled the bottleneck before jumping into code. I implemented a clean, testable solution using clear boundaries, added validation and error handling, and verified the change with automated checks—resulting in measurably faster delivery and fewer regressions. If scaling further, I would monitor latency and introduce caching or async processing where needed.`;

  return {
    score,
    what_went_well: what_went_well.slice(0, 3),
    missing_key_points: missing_key_points.slice(0, 3),
    sample_answer,
    usedFallback: true,
  };
}
