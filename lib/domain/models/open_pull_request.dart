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

  factory OpenPullRequest.fromJson(Map<String, dynamic> json, {String? repo}) {
    final user = json['user'] as Map<String, dynamic>?;
    final base = json['base'] as Map<String, dynamic>?;
    final head = json['head'] as Map<String, dynamic>?;
    final baseRepo = base?['repo'] as Map<String, dynamic>?;
    return OpenPullRequest(
      id: json['id'] as int? ?? 0,
      number: json['number'] as int? ?? 0,
      title: json['title'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? '',
      repo: repo ?? json['repo'] as String? ?? baseRepo?['full_name'] as String? ?? '',
      author: json['author'] is String ? json['author'] as String : (user?['login'] as String? ?? 'unknown'),
      updatedAt: json['updatedAt'] as String? ?? json['updated_at'] as String? ?? '',
      baseRef: json['baseRef'] as String? ?? base?['ref'] as String? ?? '',
      headRef: json['headRef'] as String? ?? head?['ref'] as String? ?? '',
      labels: (json['labels'] as List<dynamic>? ?? const [])
          .whereType<Map<String, dynamic>>()
          .map(IssueLabel.fromJson)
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
