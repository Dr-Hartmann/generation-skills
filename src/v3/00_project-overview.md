# Version 3 Project Overview

The v3 project contains an independent mini-app generator, shared implementation, topic briefs, and human-readable product requirements.

For generation work, follow `app-generator/SKILL.md`. It is the only detailed reference for tool arguments, accepted inputs, internal configuration, and the scene API. Numbered documents in this directory describe user-visible behavior and design goals; they are not tool manuals.

The generator provides shared application behavior. Topic briefs should focus on subject matter and must not redefine shared runtime responsibilities.

Keep temporary input files and generated outputs outside the repository. A human maintainer reviews completed deliverables before archiving them.
