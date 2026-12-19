import 'package:codando_monitor_site/domain/models/open_issue.dart';

class MilestoneGroup {
  const MilestoneGroup({
    required this.title,
    required this.dueOn,
    required this.issues,
  });

  final String? title;
  final String? dueOn;
  final List<OpenIssue> issues;
}
