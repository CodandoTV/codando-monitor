# AGENTS.md

## Project Overview

`codando_monitor_site` is a bilingual (`pt-BR` at `/`, `en` at `/en`) static Jaspr (`0.23.x`) website for the `CodandoTV` GitHub organization.

## Architecture & Boundaries

Enforced by `eagle_eye_config.json` and `analysis_options.yaml` (`always_use_package_imports: true`):

- `lib/domain/`: Pure Dart only (`dart:core`, `dart:convert`, `dart:math`, `package:codando_monitor_site/domain/**`). No `data/`, `ui/`, `di/`, Jaspr, or `dart:io`.
- `lib/data/models/`: Only `dart:core` and `package:codando_monitor_site/data/models/**`.
- `lib/data/*_source.dart`: Only `data/models/` and `domain/`. Data sources never import each other.
- `lib/data/`: Never imports `lib/ui/` or `lib/di/`.
- `lib/ui/`: Never imports `lib/data/` or `lib/di/`. Widgets receive domain models via constructor arguments.

## Verification Commands

```sh
dart format --output=none --set-exit-if-changed lib test
dart analyze
dart test
dart run --packages=tool/eagle_eye/.dart_tool/package_config.json tool/eagle_eye/bin/run.dart
```
