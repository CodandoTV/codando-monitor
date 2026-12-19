class RepoSummary {
  const RepoSummary({
    required this.name,
    required this.fullName,
    required this.htmlUrl,
    required this.stars,
    required this.openIssues,
    required this.language,
    required this.archived,
    required this.fork,
    required this.description,
  });

  factory RepoSummary.fromJson(Map<String, dynamic> json) {
    return RepoSummary(
      name: json['name'] as String? ?? '',
      fullName: json['fullName'] as String? ?? json['full_name'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? '',
      stars: json['stars'] as int? ?? json['stargazers_count'] as int? ?? 0,
      openIssues: json['openIssues'] as int? ?? json['open_issues_count'] as int? ?? 0,
      language: json['language'] as String?,
      archived: json['archived'] as bool? ?? false,
      fork: json['fork'] as bool? ?? false,
      description: json['description'] as String? ?? '',
    );
  }

  final String name;
  final String fullName;
  final String htmlUrl;
  final int stars;
  final int openIssues;
  final String? language;
  final bool archived;
  final bool fork;
  final String description;

  Map<String, dynamic> toJson() => {
    'name': name,
    'fullName': fullName,
    'htmlUrl': htmlUrl,
    'stars': stars,
    'openIssues': openIssues,
    'language': language,
    'archived': archived,
    'fork': fork,
    'description': description,
  };
}
