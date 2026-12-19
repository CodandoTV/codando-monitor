import 'package:codando_monitor_site/domain/models/issue_label.dart';
import 'package:codando_monitor_site/domain/models/issue_milestone.dart';

class OpenIssue {
  const OpenIssue({
    required this.id,
    required this.number,
    required this.title,
    required this.htmlUrl,
    required this.repo,
    required this.author,
    required this.comments,
    required this.updatedAt,
    required this.labels,
    this.milestone,
  });

  factory OpenIssue.fromJson(Map<String, dynamic> json) {
    return OpenIssue(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      author: json['author'] as String? ?? '',
      comments: json['comments'] as int? ?? 0,
      updatedAt: json['updatedAt'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .map((e) => IssueLabel.fromJson(e as Map<String, dynamic>))
          .toList(),
      milestone: json['milestone'] != null ? IssueMilestone.fromJson(json['milestone'] as Map<String, dynamic>) : null,
    );
  }

  final int id;
  final int number;
  final String title;
  final String htmlUrl;
  final String repo;
  final String author;
  final int comments;
  final String updatedAt;
  final List<IssueLabel> labels;
  final IssueMilestone? milestone;

  Map<String, dynamic> toJson() => {
    'id': id,
    'number': number,
    'title': title,
    'htmlUrl': htmlUrl,
    'repo': repo,
    'author': author,
    'comments': comments,
    'updatedAt': updatedAt,
    'labels': labels.map((e) => e.toJson()).toList(),
    'milestone': milestone?.toJson(),
  };
}
