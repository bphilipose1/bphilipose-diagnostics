/** @typedef {(typeof projectData)[number]} Project */
export const projectData = [
  {
    id: 1,
    title: "LegalEase",
    tag: "Applied AI",
    description: "Academic RAG assistant exploring document-grounded guidance and privacy-conscious AI workflows.",
    metrics: [{ value: "Academic", label: "Capstone" }],
    stack: ["Python", "LLMs", "RAG"],
    constraint: "Information-assistance systems need careful grounding, privacy considerations, and clear limits.",
    implementation: "Collaborated on an interdisciplinary academic prototype for document-grounded assistance. The public case study focuses on the problem space and engineering approach rather than domain-specific implementation details."
  },
  {
    id: 2,
    title: "Distributed Systems",
    tag: "Systems",
    description: "Implementations exploring peer-to-peer networking, distributed hash tables, concurrent network services, and message-passing systems.",
    metrics: [{ value: "Systems", label: "Focus" }],
    stack: ["Python", "C++", "TCP/UDP", "MPI"],
    constraint: "Distributed software needs clear protocols, resilient communication, and predictable behavior as system complexity grows.",
    implementation: "Built course and research projects covering distributed data structures, network services, and parallel computation, with a focus on practical systems fundamentals."
  },
  {
    id: 3,
    title: "High-Performance Computing",
    tag: "Performance",
    description: "GPU and parallel-computing projects focused on sorting, scanning, clustering, memory efficiency, and profiling.",
    metrics: [{ value: "HPC", label: "Focus" }],
    stack: ["C++", "CUDA", "MPI", "Nsight"],
    constraint: "Performance work requires balancing algorithmic design, parallelism, and memory behavior.",
    implementation: "Developed GPU and distributed-computing exercises that applied profiling and parallel-programming techniques to practical workloads."
  },
  {
    id: 4,
    title: "ML Evaluation & Serving",
    tag: "ML Systems",
    description: "Applied ML projects spanning model training, evaluation, GPU acceleration, and performance-aware inference workflows.",
    metrics: [{ value: "ML", label: "Focus" }],
    stack: ["PyTorch", "TensorFlow", "CUDA", "TFLite"],
    constraint: "Applied ML work must connect model quality, data handling, evaluation discipline, and the constraints of its target runtime.",
    implementation: "Built and evaluated applied ML work using modern deep-learning frameworks and GPU-accelerated workflows, then adapted models for resource-constrained inference through quantization and runtime validation."
  }
];
