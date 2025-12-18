
# Diary

## Consideration
1. Auto-Increment DB record `id` 
   1. For this implementation, I chose to use an auto-incrementing primary key for the database record id to accelerate development and keep the scope focused. I’m aware that for externally facing applications, exposing sequential identifiers can pose security and enumeration risks, and a non-guessable identifier (such as a UUID or hash-based ID) would be more appropriate for production use.
2. Structured LLM Response
   1. I’ve opted to use structured LLM response parsing to keep the UI implementation straightforward and predictable. While this approach simplifies rendering and reduces UI complexity, I’m aware that an alternative design could persist both structured and raw (unstructured) JSON responses in the database and apply a parsing layer at render time. That approach would offer greater flexibility and future-proofing at the cost of additional complexity
3. Folder structure
   1. I’ve intentionally kept the server and client codes separated to improve code clarity, ownership, and navigability. This separation makes the system easier to reason about and reduces coupling between layers. Additionally, I’ve colocated tests with their respective implementations to make them easier to discover, maintain, and evolve alongside the code they validate.
4. Slim Controller, Fat Service
   1. For this implementation, I’ve followed a fat-service, thin-controller approach. Controllers are intentionally kept lightweight and focused solely on handling HTTP concerns, while business and orchestration logic resides in the service layer. This separation improves testability, promotes reuse of core logic, and keeps the overall architecture easier to maintain and evolve.
5. Vitest vs Jest
   1. I chose Vitest over Jest to reduce configuration complexity, and improve test performance and developer experience. Vitest provides a Jest-compatible API while offering faster execution, first-class TypeScript support, and an ESM-first architecture.
6. Using confirm() instead of building confirmation modal
   1. I intentionally used the native confirm() modal to avoid overengineering at this stage and to keep the implementation lightweight and focused on core functionality. While this isn’t the ideal long-term UX solution, it provides a pragmatic baseline and can be iterated on or replaced with a more robust, custom modal given additional time or evolving requirements.
