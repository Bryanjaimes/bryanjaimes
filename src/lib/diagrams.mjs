// Architecture Lab. Nodes appear in A-H order. Edges and paths use those letters.
// The six editable inputs in each case are [name, default, min, max, step, unit].
// All dollar amounts and case sizes are illustrative exercise inputs.
export const diagrams = [
  {
    name: "Satellite triage",
    area: "Aerospace",
    pat: "Decide at the source",
    title: "Which scenes should reach Earth first?",
    design: "Save each raw scene before scoring. Rank small alerts first, preserve a sample of rejected scenes and reconcile delivery receipts. A relay or another station changes the contact schedule.",
    risk: "The contact schedule sets a lower bound on delivery time. A faster classifier cannot create an earlier contact.",
    hw: "Compare a CPU rules filter with a low-power inference accelerator on the same scenes. Keep queueing on the CPU. Qualify the entire board for power, radiation, memory and thermal limits before choosing precision.",
    scale: "At 100×, send a manifest and crops first. Add contact capacity or curtail collection. Set an explicit retention policy for raw scenes and reserve space for audit samples.",
    bench: "Replay timestamped scenes against a real pass schedule. Compare FIFO and priority delivery on recall at ten minutes, useful MB per pass and missed positives in a random audit sample. Repeat with the link down.",
    paths: ["ABCDH", "ABCGDH"],
    failEdges: ["CG", "GD"],
    incident: "Miss a pass",
    failure: "The next contact is 18 minutes away. Flag the ten-minute target as missed, retain the queue and use an approved relay if available. On reconnection, deduplicate by scene ID.",
    scales: "scenes per contact",
    limits: "Assume 80% payload efficiency, a $90 contact and an empty queue. Store three full collections. The ten-minute target covers the whole priority set. Timing omits preprocessing and ground handling.",
    intro: "A wildfire team has one short radio contact. Can a satellite deliver the most urgent images in ten minutes and keep enough evidence to find missed fires?",
    slug: "satellite-triage",
    nodes: [
      ["input", "Camera sweep", "Timestamp a capture. Write a scene ID, acquisition time and size to both branches."],
      ["edge", "Edge scorer", "Read a bounded tile, estimate urgency and attach a model version. Use lower precision only after comparing recall."],
      ["gate", "Priority queue", "Schedule alerts by urgency and age. Reserve some bytes for auditing low-ranked scenes."],
      ["io", "Radio contact", "Transmit complete messages with IDs. The receiver acknowledges each message only after durable storage."],
      ["store", "Raw scene store", "Keep full scenes in a rolling buffer. An acknowledgment and a retention rule control eviction."],
      ["gate", "Audit sample", "Select a known fraction of low scores for independent review. Preserve the denominator."],
      ["fail", "Retry spool", "Hold missed transfers until the next contact. Carry forward both expiry and priority."],
      ["human", "Ground review", "Match receipts, flag late reports and have an analyst assess detections and audit samples."]
    ],
    edges: [["AB", "frames"], ["BC", "scores"], ["CD", "first"], ["DH", "alert"], ["AE", "raw"], ["EF", "audit"], ["FG", "sampled"], ["GD", "resend"], ["CG", "missed"]],
    inputs: [
      ["Scenes", 60, 10, 350, 5, "per pass"],
      ["Scene size", 160, 20, 320, 10, "MB"],
      ["Priority share", 5, 1, 50, 1, "%"],
      ["Link speed", 50, 5, 200, 5, "Mb/s"],
      ["Window", 120, 30, 600, 10, "s"],
      ["Wait to contact", 6, 0, 30, 1, "min"]
    ],
    refs: [
      ["ESA · Earth observation on Φsat-2", "https://www.esa.int/missions/about-us/directorates/earth-observation-programmes/futureeo/phisat-2"],
      ["ESA · Relay links and contact delays", "https://www.esa.int/ESA_Multimedia/Images/2015/06/EDRS_solves_downlink_delay"]
    ]
  },
  {
    name: "Surgical video",
    area: "Healthcare",
    pat: "Protect the live view",
    title: "What survives a frozen GPU?",
    design: "Split the signal before the compute stack. A separate selector defaults to the clean feed. Match frame IDs, validate a heartbeat and suppress stale output. Verify common power and display risks separately.",
    risk: "Throughput sets the frame cadence. A separate age limit governs whether an overlay may appear. A fresh heartbeat alone cannot prove the displayed mask is current.",
    hw: "Use dedicated video I/O for the clean path and test an isolated GPU at batch one for segmentation and composition. Avoid queue buildup. Compare a CPU baseline on identical frames.",
    scale: "At 100×, isolate rooms and distribute updates in stages. Centralize de-identified timing metrics. Keep the live display local even if the network fails.",
    bench: "Record an optical timing cue at capture and display. Measure p50, p99, worst age, missing frames and changeover time. Inject stale masks, GPU resets and a stuck compositor. Compare with the clean feed.",
    paths: ["AEFGCD", "ABCD"],
    failEdges: ["AB", "BC", "HC"],
    incident: "Freeze the compositor",
    failure: "Cut the overlay heartbeat while the camera runs. The independent selector must show the clean feed. Latch the fault, log the last good frame ID and require a tested recovery sequence.",
    scales: "simultaneous rooms",
    limits: "Assume 3840 × 2160 RGB at three bytes/pixel and three raw buffers per room. One dedicated unit per room. GPU work is serial. Other stages may overlap across frames. A single-frame sum is a planning estimate.",
    intro: "A camera feeds a surgical display. Can the clean video keep playing if the GPU, compositor or software freezes?",
    slug: "surgical-video",
    nodes: [
      ["input", "Camera split", "Duplicate the source before the accelerator. Frame IDs and timestamps must travel with both branches."],
      ["io", "Clean video feed", "A dedicated video path avoids both GPU memory and the compositor."],
      ["gate", "Independent selector", "Use the clean input by default. Select the optional composed stream only while it is current and authorized."],
      ["human", "Local display", "Measure visible output and the switch interval. Keep base video available even when analytics are offline."],
      ["edge", "Frame transfer", "Measure transfer and format conversion at the camera rate. Bound the queue."],
      ["gpu", "Segment frame", "Produce a mask tagged with its source frame ID. Reject a late mask instead of reusing it."],
      ["gpu", "Composite view", "Blend only matching frame and mask IDs. Emit an independent stream for the selector."],
      ["fail", "Watchdog timer", "Observe output age and frame progress independently. Withdraw overlay permission on a missed deadline."]
    ],
    edges: [["AB", "clean"], ["BC", "bypass"], ["CD", "video"], ["AE", "copy"], ["EF", "pixels"], ["FG", "mask"], ["GC", "overlay"], ["GH", "pulse"], ["HC", "disable"]],
    inputs: [
      ["Rooms", 1, 1, 12, 1, "rooms"],
      ["Frame rate", 60, 24, 120, 1, "fps"],
      ["GPU service", 9, 1, 35, 1, "ms/frame"],
      ["Other stages", 24, 5, 60, 1, "ms"],
      ["Age limit", 50, 20, 100, 1, "ms"],
      ["Dedicated unit", 3, 1, 10, 0.25, "$/h"]
    ],
    refs: [
      ["NVIDIA · Sensor-to-display timing", "https://docs.nvidia.com/holoscan/sensor-bridge-e2e-latency-tool/1-0-latest/introduction/overview"],
      ["FDA · Good machine learning practice", "https://www.fda.gov/media/153486/download"]
    ]
  },
  {
    name: "Hospital GPU pool",
    area: "Healthcare",
    pat: "Share capacity with limits",
    title: "Do five teams need five GPUs?",
    design: "Authenticate at the gateway. Queue references to studies, assign urgency by policy and bound each tenant’s share. Keep a warm spare if one device must fail without losing capacity. Test a reserved lane against simple priority.",
    risk: "Priority reorders waiting jobs. A running, non-preemptive job can still occupy every worker when the urgent study arrives.",
    hw: "Use CPU workers for DICOM parsing, validation and retries. Pin approved versions on warm GPU workers. Limit batch duration and measure peak device memory for every model mix.",
    scale: "At 100×, shard by site and model residency. Separate urgent capacity from long batches, bound queues and report rejected work. Keep the original clinician workflow reachable during an outage.",
    bench: "Replay a burst trace through FIFO, priority and reserved capacity. Track urgent p95 completion, routine maximum wait, duplicate results and hourly cost. Repeat after removing one device.",
    paths: ["ABCDH", "ABFGH"],
    failEdges: ["CG", "FG", "GH"],
    incident: "Lose a worker",
    failure: "Stop dispatching to the unhealthy worker. Activate a warm spare, replay its unacknowledged job using the same study and version key, and pause routine admissions if urgent wait rises.",
    scales: "studies/min",
    limits: "One worker per 24 GiB GPU with 4 GiB reserved. Add one warm spare and compare against five dedicated devices. Assume steady peak arrivals for unit cost. Working set covers activations and scratch. Host and network costs excluded.",
    intro: "Five teams want dedicated GPUs. Compare a shared pool with a reserved lane for urgent scans, including the cost of keeping a spare.",
    slug: "hospital-gpu-pool",
    nodes: [
      ["input", "Hospital sources", "Accept study, signal and text events through adapters. Keep patient content in controlled source systems."],
      ["cpu", "Protocol gateway", "Authenticate the tenant, validate the message and attach an opaque work ID. Keep clinical data out of logs."],
      ["gate", "Priority dispatcher", "Order by urgency with per-tenant limits and a maximum routine wait. Dispatch only to healthy, compatible workers."],
      ["gpu", "Warm GPU pool", "Execute a pinned model. Measure batch size, memory headroom and time until a worker is free."],
      ["store", "Model registry", "Track approvals and versions. Restrict which workloads may use each model."],
      ["store", "Durable job log", "Record accepted jobs before dispatch. A lease expiry makes a lost job eligible for replay."],
      ["fail", "Spare worker", "Load the approved model in advance and test promotion time. Retain a human workflow for total outages."],
      ["human", "Clinical worklist", "Write one result per study, version and task ID. Monitor receipt time at the worklist."]
    ],
    edges: [["AB", "events"], ["BC", "requests"], ["CD", "next"], ["DH", "results"], ["BF", "persist"], ["EF", "version"], ["FG", "replay"], ["CG", "failover"], ["GH", "results"]],
    inputs: [
      ["Peak studies", 12, 1, 120, 1, "per min"],
      ["GPU service", 4, 1, 20, 0.5, "s/study"],
      ["Max utilization", 70, 30, 95, 5, "%"],
      ["GPU price", 2, 0.5, 10, 0.25, "$/h"],
      ["Model weights", 8, 2, 24, 1, "GiB"],
      ["Working set", 6, 1, 24, 1, "GiB"]
    ],
    refs: [
      ["NVIDIA · Triton scheduling and queue limits", "https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/batcher.html"]
    ]
  },
  {
    name: "Shadow migration",
    area: "Healthcare",
    pat: "Run both before switching",
    title: "When can the old pipeline retire?",
    design: "Mirror permitted, versioned inputs to an isolated candidate. Keep both outputs in a comparison log. Predefine acceptable differences and an independent review process. A separate release decision controls a staged switch.",
    risk: "Agreement can hide a shared error. A strict equality test can also flag harmless formatting differences. Define the decision rule and a representative independent evaluation before collecting results.",
    hw: "Retain a CPU reference service and test the candidate on a GPU only for the measured bottleneck. Keep routing, comparison and release approval on the CPU. Include data movement and idle reservation in the quote.",
    scale: "At 100×, bound shadow traffic by cohort, isolate credentials and capacity, and prioritize rare or high-impact cases. Report coverage gaps. Never let the shadow backlog block the incumbent.",
    bench: "Use synthetic report pairs with known mismatches. Measure missed material defects, review load, p95 turnaround and cost per case. Rehearse rollback and verify the shadow writer cannot publish.",
    paths: ["ABCD", "ABFGH"],
    failEdges: ["BF", "FG", "GH"],
    incident: "Find a discrepancy",
    failure: "Quarantine the candidate output, preserve versions and route the discrepancy for independent review. The incumbent path continues under existing policy. Investigate any concern about the incumbent through its own escalation process.",
    scales: "cases per day",
    limits: "Mirror all jobs. Retain one input and two equally sized outputs per case during shadowing. Include allocated idle capacity and I/O in the unit quotes. Savings start after full retirement. Ignore discounting.",
    intro: "A lab wants to compare an accelerated reporting service with its current workflow. How can it test both while only one has permission to publish?",
    slug: "shadow-migration",
    nodes: [
      ["input", "Versioned input", "Copy an approved, immutable input reference and run ID. Use synthetic records for the evaluation exercise."],
      ["store", "Mirror buffer", "Keep the production lane independent. Permit the shadow service to read only the approved sample."],
      ["cpu", "Existing service", "Honor the validated workflow and version. Maintain a tested rollback target."],
      ["human", "Authorized result", "Only the current approved service has permission to publish. Capture its receipt."],
      ["gate", "Access policy", "Restrict recipients and retention. Revoke the shadow destination without interrupting production."],
      ["gpu", "Isolated candidate", "Run with separate capacity. Block all candidate writes to the live destination during shadowing."],
      ["gate", "Compare results", "Match run IDs and versions. Categorize material and representational differences for review."],
      ["human", "Review board", "Inspect discrepancies, coverage and rollback evidence. Release authority remains outside the automated comparison."]
    ],
    edges: [["AB", "input"], ["BC", "live"], ["CD", "approved"], ["EB", "scope"], ["BF", "mirror"], ["CG", "baseline"], ["FG", "shadow"], ["GH", "review"]],
    inputs: [
      ["Cases", 120, 10, 600, 10, "per day"],
      ["Current cost", 0.4, 0.05, 3, 0.01, "$/case"],
      ["Candidate cost", 0.16, 0.01, 2, 0.01, "$/case"],
      ["Shadow period", 30, 5, 90, 5, "days"],
      ["Migration labor", 2400, 0, 20000, 100, "$"],
      ["Report payload", 8, 1, 100, 1, "MB"]
    ],
    refs: [
      ["AWS · Shadow testing without live responses", "https://docs.aws.amazon.com/en_en/sagemaker/latest/dg/shadow-tests.html"]
    ]
  },
  {
    name: "Pricing surrogate",
    area: "Finance",
    pat: "Route around uncertainty",
    title: "When should a fast model decline?",
    design: "Check data freshness, joint input coverage, uncertainty and exposure. Route questionable requests to the reference. Independently sample accepted inputs for a paired comparison. Attach method and version to every response.",
    risk: "The fallback fraction determines how much reference capacity is needed. Sampling and fallback both consume it. Treat the reference as a model with its own uncertainty.",
    hw: "Start with CPU routing and a CPU reference pool. Benchmark batched GPU inference against a CPU surrogate at the target concurrency. Use a GPU only if the occupied service saves time or money.",
    scale: "At 100×, reserve capacity by risk class, batch compatible work, sample by exposure and apply backpressure. Compare against pricing every request on the reference pool.",
    bench: "Replay held-out and shifted inputs. Log coverage, p99 and worst observed absolute error by exposure, reference uncertainty, fallback completion time and cost per thousand requests. Include near-boundary cases.",
    paths: ["ABCD", "ABFGD"],
    failEdges: ["BF", "FG", "GD"],
    incident: "Shift the input mix",
    failure: "If half the requests fall outside the guard, protect reference capacity. Queue lower-priority work or return a pending status. Never silently widen the guard to reduce load.",
    scales: "requests per second",
    limits: "One reference request per worker, 65% target CPU load and 500 eligible requests/s per GPU at target utilization. Allow 2 MiB per reference job in service. Prices exclude routing, storage and backlog.",
    intro: "A fast valuation model can handle routine requests. How much capacity should the team reserve to check its answers and handle unusual inputs?",
    slug: "pricing-surrogate",
    nodes: [
      ["input", "Price request", "Freeze request ID, inputs, timestamp and exposure tier so sample comparisons are meaningful."],
      ["gate", "Domain guard", "Route by validity, uncertainty and exposure. Marginal feature ranges alone can miss unfamiliar combinations."],
      ["gpu", "Fast estimate", "Batch eligible requests within their time budget. Return the estimate with guard and model versions."],
      ["io", "Tagged result", "Identify the method, version and age. Use an explicit pending status if neither path can meet the deadline."],
      ["cpu", "Audit sampler", "Independently sample eligible inputs across exposure and uncertainty bands. Record inclusion probabilities."],
      ["store", "Slow job queue", "Combine fallbacks and audit copies. Prioritize live work while protecting a minimum audit budget."],
      ["cpu", "Reference pool", "Run the approved reference method. Route only live responses to the caller. Retain the reference uncertainty."],
      ["gate", "Paired review", "Join sampled estimates and reference values by ID. Review drift and adjust routing under change control."]
    ],
    edges: [["AB", "snapshot"], ["BC", "eligible"], ["CD", "fast"], ["BF", "slow"], ["BE", "sample"], ["EF", "replay"], ["FG", "job"], ["GD", "live"], ["GH", "audit"], ["DH", "sampled"]],
    inputs: [
      ["Requests", 200, 10, 1200, 10, "per s"],
      ["Fallback share", 8, 0, 100, 1, "%"],
      ["Audit of fast path", 5, 0, 100, 1, "%"],
      ["Reference time", 250, 10, 1000, 10, "ms"],
      ["CPU worker", 0.6, 0.1, 3, 0.1, "$/h"],
      ["GPU service", 2.4, 0.5, 12, 0.1, "$/h"]
    ],
    refs: [
      ["Federal Reserve · Model validation and monitoring", "https://www.federalreserve.gov/frrs/guidance/supervisory-guidance-on-model-risk-management.htm"]
    ]
  },
  {
    name: "Fraud scoring",
    area: "Finance",
    pat: "Move context off the live path",
    title: "What belongs in ten milliseconds?",
    design: "Build historical features offline. Publish versioned snapshots with expiry. At request time read by key and score locally. Route missing or old features to an explicitly tested reduced model or review policy.",
    risk: "Cache age, tail latency and cold starts matter together. A decision is not an outcome label. Join later confirmed outcomes by event time and protect against future information in training.",
    hw: "Test graph embedding batches on a GPU only if they limit refresh time. Keep the online tree scorer on CPU near the feature store. Compare with an all-CPU baseline including cache misses.",
    scale: "At 100×, shard and replicate by entity key, monitor hot keys, publish snapshots atomically and cap retries. Refresh fast-changing signals independently of the full graph.",
    bench: "Replay events in timestamp order. Compare p99 latency, precision at a fixed review budget, missed loss and false declines for cache hits, stale records and new accounts. Use labels that have had time to mature.",
    paths: ["EFGH", "EFDH"],
    failEdges: ["FD", "DH"],
    incident: "Expire the cache",
    failure: "Apply a strict lookup timeout. Mark the context missing, use an approved fallback and record the route. Monitor false positives separately for new accounts. Never invent a zero-valued history.",
    scales: "live request rate",
    limits: "70% CPU load, two copies of each row, $0.03/GB-h for payload storage, $0.20/core-h and two $2 GPU-hours per day. Scale online traffic only. Both paths use the same assumed CPU time. Ignore index overhead.",
    intro: "A payments team wants graph context without running a graph model during authorization. What happens when a new account has no history?",
    slug: "fraud-scoring",
    nodes: [
      ["store", "Past events", "Build time-correct training examples from historical transactions and delayed confirmed outcomes."],
      ["gpu", "Graph batch", "Compute features on a schedule. Benchmark the full refresh against a cheaper CPU alternative."],
      ["store", "Feature snapshot", "Publish a version and expiry. Support a rollback to a known compatible snapshot."],
      ["fail", "Fallback policy", "Use only features guaranteed to be present. Apply a separately approved review policy and log missingness."],
      ["input", "Live request", "Start the client clock. Pass entity key, event time and current request features."],
      ["gate", "Timed lookup", "Check freshness and schema, then return one bounded lookup result. Refuse incompatible snapshots."],
      ["cpu", "CPU scorer", "Combine request features and cached context. Profile the tail under concurrent traffic."],
      ["io", "Reasoned decision", "Return a decision, reason and version. Link later confirmed outcomes using the request ID."]
    ],
    edges: [["AB", "history"], ["BC", "refresh"], ["CF", "features"], ["EF", "key"], ["FG", "hit"], ["GH", "score"], ["FD", "miss"], ["DH", "fallback"]],
    inputs: [
      ["Requests", 2000, 100, 10000, 100, "per s"],
      ["Cache hits", 97, 0, 100, 1, "%"],
      ["Active entities", 1, 1, 100, 1, "million"],
      ["Feature row", 512, 128, 2048, 128, "bytes"],
      ["CPU service", 0.6, 0.1, 4, 0.1, "ms"],
      ["Transport + I/O", 7, 1, 15, 0.5, "ms"]
    ],
    refs: [
      ["Feast · Online feature storage", "https://docs.feast.dev/master/getting-started/components/online-store"],
      ["Feast · Point-in-time joins", "https://docs.feast.dev/getting-started/concepts/point-in-time-joins"]
    ]
  },
  {
    name: "Flight simulation",
    area: "Aerospace",
    pat: "Simulate many paths and reduce",
    title: "How much can 100,000 flights tell us?",
    design: "Assign a reproducible random stream to each scenario ID. Run bounded chunks. Merge event counts and quantile summaries with a specified error policy. Store the run manifest and replay an independent baseline.",
    risk: "Adding paths reduces sampling error under the model. It cannot repair incorrect physics or missing dependencies. A p99 estimate answers a different question from a one-in-100,000 event.",
    hw: "Use CPU reference runs on small fixed samples. Profile GPU throughput, branch divergence and memory transfers on larger batches. Keep event counts integer and test floating-point reductions separately.",
    scale: "At 100×, partition by stable path ID, reduce locally and merge counters. Keep a bounded sample for replay. Stream batches through fixed memory and account for communication and quantile error.",
    bench: "Compare CPU and GPU outputs on identical paths. Sweep chunk sizes and independent seeds. Record events, confidence bounds, throughput including reduction, peak memory and quantile error against exact sorting.",
    paths: ["ABCDH", "ABFGH"],
    failEdges: ["BF", "FG", "GH"],
    incident: "Observe zero events",
    failure: "Compute a one-sided upper bound under independent, equal-probability trials. Report the model assumptions and uncertainty. Revisit sample size before claiming that the event is sufficiently rare.",
    scales: "simulated paths",
    limits: "One GPU, constant throughput, reusable chunk buffer and fixed transfer plus merge time. Cost uses exact seconds. The bound assumes independent, identically distributed Bernoulli trials and zero observed events.",
    intro: "An engineering team simulates 100,000 flights and observes no failures. How much uncertainty remains around a rare event?",
    slug: "flight-simulation",
    nodes: [
      ["input", "Flight model", "Freeze model, dependency assumptions, scenario space, outputs and the exact event definition."],
      ["cpu", "Path streams", "Derive a reproducible stream from run and scenario IDs. Replaying a path should survive rescheduling."],
      ["gpu", "Path batches", "Run independent chunks on parallel workers. Stream state when a full batch would exceed memory."],
      ["cpu", "Count and merge", "Merge integer exceedance counts and a documented quantile summary. Compare against an exact small run."],
      ["store", "Run manifest", "Keep model versions, seeds, stream rules, hardware, precision and reduction settings."],
      ["cpu", "CPU replay", "Run selected paths on a higher-precision reference. Compare event status near thresholds."],
      ["gate", "Tail audit", "Check stream independence, confidence bounds and quantile error. Flag insufficient evidence explicitly."],
      ["human", "Engineering review", "Report intervals, model limitations and a recommendation for more evidence. Keep approval separate."]
    ],
    edges: [["AB", "seed"], ["BC", "paths"], ["CD", "counts"], ["DH", "bounds"], ["AE", "record"], ["EF", "replay"], ["BF", "sample"], ["FG", "compare"], ["CG", "tails"], ["GH", "evidence"]],
    inputs: [
      ["Paths", 100000, 10000, 1000000, 10000, "per run"],
      ["GPU rate", 50000, 1000, 200000, 1000, "paths/s"],
      ["Fixed overhead", 0.8, 0, 8, 0.1, "s"],
      ["Chunk size", 8192, 1024, 65536, 1024, "paths"],
      ["State per path", 512, 64, 4096, 64, "bytes"],
      ["GPU rate card", 3, 0.5, 20, 0.5, "$/h"]
    ],
    refs: [
      ["NVIDIA · Random streams in cuRAND", "https://docs.nvidia.com/cuda/curand/device-api-overview.html"]
    ]
  },
  {
    name: "Aircraft twin",
    area: "Aerospace",
    pat: "Compare the asset with its twin",
    title: "Is the engine drifting or the sensor?",
    design: "Buffer timestamped packets on the aircraft. Predict expected readings from independent operating context and prior state. Align by event time and compare against held-out sensor values. Route persistent, credible residuals to review.",
    risk: "A gap is evidence to investigate. Sensor quality, timing and operating regime must be checked before an analyst assigns a cause. A periodic reference job also needs validation.",
    hw: "Use CPU buffering and simple residual checks near the source. Test GPU batches for fleet model fitting or physics refresh only when they shorten the update window. Compare with an operating-regime baseline.",
    scale: "At 100×, partition by aircraft, cap replay bandwidth, preserve event time and deduplicate retransmissions. Budget reviewer hours alongside inference. Limit rollouts by asset group.",
    bench: "Split histories by engine and time. Test drift, missing packets and changes in operating regime. Track warning lead time, false alerts per 100 engine-hours and review minutes against a fixed schedule.",
    paths: ["ABCDH", "ABFGH"],
    failEdges: ["FG", "GH"],
    incident: "Drift one sensor",
    failure: "Inject an offset in one channel. Check other channels and calibration history, quarantine suspect inputs and flag an instrumentation review. Avoid silently updating the twin to fit a fault.",
    scales: "aircraft in service",
    limits: "Four bytes per channel plus 25% overhead. Ten flying hours per aircraft daily. Score 25% of records at $0.10 per million records. Review costs $60 per hour. One record holds all channels. Six review hours available daily.",
    intro: "Engine readings drift during flight. Is the sensor changing, is the operating regime different, or does a component merit inspection?",
    slug: "aircraft-twin",
    nodes: [
      ["input", "Aircraft telemetry", "Tag aircraft, sensor, sequence and event time. Separate prediction inputs from the held-out target."],
      ["store", "Edge buffer", "Use bounded local storage and idempotent replay. Record missing intervals explicitly."],
      ["gpu", "Expected value", "Use operating settings and prior state. Never copy the current target measurement into its own predictor."],
      ["gate", "Residual test", "Align expected and actual observations at the same instant. Normalize within operating regime."],
      ["cpu", "Reference run", "Evaluate a slower model on a curated history. Promote a new version only after independent review."],
      ["cpu", "Sensor check", "Check synchronization, calibration, duplicates and cross-channel consistency before comparing values."],
      ["fail", "Sensor review", "Isolate suspect channels. Ask for corroboration if a measurement becomes implausible."],
      ["human", "Maintenance review", "Review evidence, record findings and return confirmed outcomes to the next evaluation."]
    ],
    edges: [["AB", "packets"], ["BC", "context"], ["CD", "model"], ["DH", "flag"], ["BF", "readings"], ["FD", "actual"], ["FG", "suspect"], ["GH", "triage"], ["EF", "baseline"], ["FC", "status"]],
    inputs: [
      ["Aircraft", 40, 5, 500, 5, "aircraft"],
      ["Sampling", 50, 5, 200, 5, "Hz"],
      ["Signals", 20, 5, 200, 5, "channels"],
      ["Offline interval", 120, 10, 600, 10, "min"],
      ["Review rate", 0.5, 0.1, 5, 0.1, "per 100 h"],
      ["Review duration", 25, 5, 90, 5, "min"]
    ],
    refs: [
      ["NASA · C-MAPSS simulated engine histories", "https://data.nasa.gov/dataset/cmapss-jet-engine-simulated-data"]
    ]
  },
  {
    name: "Proof verification",
    area: "Mathematics",
    pat: "Propose in parallel and verify",
    title: "What does a verified proof guarantee?",
    design: "Lock the proposition and allowed dependencies. Generate candidates in batches, apply bounded CPU checks and verify the accepted theorem against the locked goal. Review assumptions before library admission.",
    risk: "A checker validates a formal statement relative to its assumptions. It cannot decide whether the statement matches the intended problem. Count unique solved goals, since duplicate proofs inflate acceptance.",
    hw: "Benchmark a small CPU search first. For larger models, size GPU memory for weights and active sequences. Profile parsing, elaboration and kernel checks independently on CPU with time and memory limits.",
    scale: "At 100×, shard by goal, cache approved dependencies and autoscale the measured limiting stage. Check accepted proofs in a clean, pinned environment before reuse.",
    bench: "Freeze a small geometry problem set and a wall-clock budget. Compare CPU search and GPU proposals. Report distinct goals solved, check time distribution, backlog, rejected assumptions and cost per distinct goal.",
    paths: ["ABCDGH", "ABCFB"],
    failEdges: ["CF", "FB", "DF"],
    incident: "Flood the verifier",
    failure: "Bound the work queue, slow generation and deduplicate repeated candidates. Quarantine timeouts and reject placeholder proofs or extra assumptions. Track queue age and unique solved goals.",
    scales: "candidate arrival rate",
    limits: "75% CPU target, one checker per core at $0.12/core-h and six proposals/s per GPU. Ignore shared libraries and restarts. Cost assumes the recommended pool. Candidate acceptance includes duplicates.",
    intro: "A model proposes more geometry proofs than the checkers can handle. Which stage should scale, and what does a successful check establish?",
    slug: "proof-verification",
    nodes: [
      ["input", "Locked statement", "Use an approved proposition ID and permitted dependencies. A Euclidean triangle identity makes a suitable exercise."],
      ["gpu", "Candidate batch", "Propose several proof terms. Keep the statement fixed and record the model version."],
      ["store", "Bounded queue", "Deduplicate candidate text, limit size and track time in queue. Slow the producer when full."],
      ["cpu", "Formal checker", "Elaborate and verify the term under pinned dependencies. Record timeout separately from invalidity."],
      ["human", "Specification review", "Obtain a human check that the formal goal matches the question. Record the permitted assumptions."],
      ["fail", "Retry budget", "Throttle attempts per goal. Distinguish a saturated verifier from a failed proof."],
      ["gate", "Assumption audit", "Reject new unapproved axioms, placeholders or a mismatch with the locked statement. Store diagnostic feedback."],
      ["io", "Verified library", "Admit only terms with a completed check and an approved assumption audit. Deduplicate by goal."]
    ],
    edges: [["AB", "goal"], ["BC", "terms"], ["CD", "check"], ["DG", "checked"], ["GH", "approved"], ["AE", "review"], ["EB", "signed"], ["CF", "full"], ["FB", "retry"], ["DF", "reject"]],
    inputs: [
      ["Proposals", 6, 1, 60, 1, "per s"],
      ["Mean check", 1.5, 0.1, 8, 0.1, "s"],
      ["CPU workers", 8, 1, 100, 1, "workers"],
      ["Acceptance", 4, 1, 50, 1, "%"],
      ["RAM per check", 0.5, 0.25, 4, 0.25, "GiB"],
      ["GPU worker", 2, 0.5, 12, 0.5, "$/h"]
    ],
    refs: [
      ["Lean · Validating a formal proof", "https://lean-lang.org/doc/reference/latest/ValidatingProofs/"],
      ["Lean · Axioms and trust", "https://lean-lang.org/doc/reference/latest/Axioms/"]
    ]
  },
  {
    name: "Experiment design",
    area: "Mathematics",
    pat: "Choose the next measurement",
    title: "Which experiment earns its cost?",
    design: "Fit competing models and quantify uncertainty. Rank feasible tests by expected information about the decision per dollar. Require explicit approval before booking. Add the observation and repeat only if the next run is worthwhile.",
    risk: "The noisiest location may teach very little. Distinguish uncertainty about a model from measurement noise. A high information score is useful only if the result could affect the decision.",
    hw: "Use a CPU grid for a small candidate list. Benchmark vectorized GPU batches for costly predictive draws. Keep the experiment plan, budget and stopping criterion with the engineering team.",
    scale: "At 100×, prune infeasible settings first and stream candidate batches. Use a diversity rule for parallel experiments. Recompute expected gain after each observation to avoid paying twice for the same answer.",
    bench: "Replay a historical sweep with outcomes hidden. Give random, evenly spaced and information-based choices the same dollar budget. Plot held-out error and wrong decisions versus spend over repeated splits.",
    paths: ["ABCDHGFEA", "ABCDHD"],
    failEdges: ["HD"],
    incident: "Veto the top run",
    failure: "Remove the infeasible condition and rerank under the remaining budget. If no feasible result would change the choice, stop. Preserve the reason for skipping a run.",
    scales: "candidate settings",
    limits: "Serial-equivalent GPU time, 256 candidates per chunk, one selection pass per round and flat physical run cost. Compare with one avoided run over the study. Engineering and setup costs excluded.",
    intro: "A wind-tunnel team can afford a few more measurements. Which test would best distinguish two competing lift predictions?",
    slug: "experiment-design",
    nodes: [
      ["store", "Prior data", "Track measurement uncertainty and hold out a set that the selector never sees."],
      ["gpu", "Predictive draws", "Estimate outcomes for each candidate under competing models. Batch only after profiling."],
      ["cpu", "Information gain", "Score expected learning about the uncertain decision and compare with cost."],
      ["gate", "Feasible list", "Remove conditions outside the permitted operating range or remaining budget. Keep the next-best alternatives."],
      ["store", "Updated data", "Append a versioned observation with its uncertainty. Refit and evaluate the stopping rule."],
      ["input", "Measured outcome", "Keep instrument readings and measurement quality separate from model predictions."],
      ["io", "Tunnel run", "Accept an explicit approved plan only. Track actual dollars, time and revision of the setup."],
      ["human", "Human approval", "Approve, reject or halt. A rejection returns to the shortlist without running an experiment."]
    ],
    edges: [["AB", "fit"], ["BC", "draws"], ["CD", "rank"], ["DH", "review"], ["HG", "approve"], ["GF", "observe"], ["FE", "log"], ["EA", "repeat"], ["HD", "veto"]],
    inputs: [
      ["Settings", 1000, 100, 10000, 100, "candidates"],
      ["Compute", 0.4, 0.1, 10, 0.1, "GPU-s/setting"],
      ["GPU rate card", 3, 0.5, 12, 0.5, "$/h"],
      ["Physical run", 5000, 100, 15000, 100, "$/run"],
      ["Study rounds", 10, 1, 50, 1, "rounds"],
      ["Data per setting", 64, 8, 1024, 8, "KiB"]
    ],
    refs: [
      ["Huan & Marzouk · Bayesian experiment design", "https://arxiv.org/abs/1212.2228"],
      ["NASA · Airfoil measurements", "https://ntrs.nasa.gov/citations/19880019495"]
    ]
  }
];
