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

  factory OpenIssue.fromJson(Map<String, dynamic> json, {String? repo}) {
    final user = json['user'] as Map<String, dynamic>?;
    final milestoneJson = json['milestone'];
    final repository = json['repository'] as Map<String, dynamic>?;
    return OpenIssue(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? '',
      repo: repo ?? json['repo'] as String? ?? repository?['full_name'] as String? ?? '',
      author: json['author'] is String ? json['author'] as String : (user?['login'] as String? ?? 'unknown'),
      comments: json['comments'] as int? ?? 0,
      updatedAt: json['updatedAt'] as String? ?? json['updated_at'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(IssueLabel.fromJson)
          .toList(),
      milestone: milestoneJson is Map<String, dynamic> ? IssueMilestone.fromJson(milestoneJson) : null,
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
