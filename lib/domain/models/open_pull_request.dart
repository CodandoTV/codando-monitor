import 'package:codando_monitor_site/domain/models/issue_label.dart';

class OpenPullRequest {
  const OpenPullRequest({
    required this.id,
    required this.number,
    required this.title,
    required this.htmlUrl,
    required this.repo,
    required this.author,
    required this.updatedAt,
    required this.baseRef,
    required this.headRef,
    required this.labels,
  });

  factory OpenPullRequest.fromJson(Map<String, dynamic> json) {
    return OpenPullRequest(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      author: json['author'] as String? ?? '',
      updatedAt: json['updatedAt'] as String? ?? '',
      baseRef: json['baseRef'] as String? ?? '',
      headRef: json['headRef'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .map((e) => IssueLabel.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final int id;
  final int number;
  final String title;
  final String htmlUrl;
  final String repo;
  final String author;
  final String updatedAt;
  final String baseRef;
  final String headRef;
  final List<IssueLabel> labels;

  Map<String, dynamic> toJson() => {
    'id': id,
    'number': number,
    'title': title,
    'htmlUrl': htmlUrl,
    'repo': repo,
    'author': author,
    'updatedAt': updatedAt,
    'baseRef': baseRef,
    'headRef': headRef,
    'labels': labels.map((e) => e.toJson()).toList(),
  };
}
