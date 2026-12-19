import 'package:codando_monitor_site/domain/models/issue_repo_count.dart';
import 'package:codando_monitor_site/domain/models/milestone_group.dart';
import 'package:codando_monitor_site/domain/models/open_issue.dart';

/// Pure Dart helpers for filtering and grouping open issues by repository and milestone.
abstract final class IssueOrganizer {
  /// Filters [issues] to [repo] (trimmed, case-insensitive) when non-empty and not `'all'`.
  static List<OpenIssue> filterByRepo(List<OpenIssue> issues, String repo) {
    final normalized = repo.trim().toLowerCase();
    if (normalized.isEmpty || normalized == 'all') return issues;
    return issues.where((issue) => issue.repo.trim().toLowerCase() == normalized).toList();
  }

  /// Groups [issues] by milestone title, sorting milestones with natural numeric order
  /// (e.g. `1.1.0v` < `2.1.0v` < `10.0.0v`) and placing issues without a milestone last.
  ///
  /// The first non-null `dueOn` encountered for a milestone wins.
  static List<MilestoneGroup> groupByMilestone(List<OpenIssue> issues) {
    final groups = <String, _MutableGroup>{};
    final noMilestone = <OpenIssue>[];

    for (final issue in issues) {
      final milestone = issue.milestone;
      if (milestone == null || milestone.title.trim().isEmpty) {
        noMilestone.add(issue);
        continue;
      }

      final key = milestone.title.trim();
      final existing = groups[key];
      if (existing != null) {
        existing.dueOn ??= milestone.dueOn;
        existing.issues.add(issue);
      } else {
        groups[key] = _MutableGroup(
          title: key,
          dueOn: milestone.dueOn,
          issues: [issue],
        );
      }
    }

    final sortedKeys = groups.keys.toList()..sort(_compareNatural);
    final result = sortedKeys.map((k) {
      final g = groups[k]!;
      return MilestoneGroup(title: g.title, dueOn: g.dueOn, issues: g.issues);
    }).toList();

    if (noMilestone.isNotEmpty) {
      result.add(MilestoneGroup(title: null, dueOn: null, issues: noMilestone));
    }
    return result;
  }

  /// Computes per-repository issue counts sorted descending by count, then alphabetically.
  static List<IssueRepoCount> issueCounts(List<OpenIssue> issues) {
    final map = <String, int>{};
    for (final issue in issues) {
      map[issue.repo] = (map[issue.repo] ?? 0) + 1;
    }
    final entries = map.entries.map((e) => IssueRepoCount(repo: e.key, count: e.value)).toList()
      ..sort((a, b) {
        final byCount = b.count.compareTo(a.count);
        return byCount != 0 ? byCount : a.repo.compareTo(b.repo);
      });
    return entries;
  }

  /// Returns the GitHub issues URL for [repo] (or the org's open issues search when `'all'`).
  static String issuesTarget({required String orgLogin, required String repo}) {
    if (repo.isEmpty || repo == 'all') {
      return 'https://github.com/search?q=org%3A$orgLogin+is%3Aissue+is%3Aopen&type=issues';
    }
    return 'https://github.com/$repo/issues';
  }

  static int _compareNatural(String a, String b) {
    final partsA = _tokenize(a);
    final partsB = _tokenize(b);
    final len = partsA.length < partsB.length ? partsA.length : partsB.length;

    for (var i = 0; i < len; i++) {
      final pa = partsA[i];
      final pb = partsB[i];
      final na = int.tryParse(pa);
      final nb = int.tryParse(pb);
      if (na != null && nb != null) {
        final cmp = na.compareTo(nb);
        if (cmp != 0) return cmp;
      } else {
        final cmp = pa.toLowerCase().compareTo(pb.toLowerCase());
        if (cmp != 0) return cmp;
      }
    }
    return partsA.length.compareTo(partsB.length);
  }

  static List<String> _tokenize(String input) {
    return RegExp(r'\d+|\D+').allMatches(input).map((m) => m.group(0)!).toList();
  }
}

class _MutableGroup {
  _MutableGroup({
    required this.title,
    required this.dueOn,
    required this.issues,
  });

  final String title;
  String? dueOn;
  final List<OpenIssue> issues;
}
