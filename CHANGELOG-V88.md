# Changelog V88

- Diagnostic assistant: generates up to five deterministic follow-up questions based on the reported symptom and missing case evidence.
- Targeted question groups cover charging/battery symptoms, display faults, startup failures, liquid exposure, overheating, connectivity and unusual noises.
- Missing identity/context/photo evidence adds practical questions while avoiding serial numbers and personal information.
- UI: displays the questions in a dedicated technical follow-up section with an explicit advisory disclaimer.
- Backward compatibility: `followUpQuestions` is optional, so historical diagnostic JSON remains valid; no Supabase schema or migration changes.
- Tests: targeted unit cases and V88 static regression checks added.
