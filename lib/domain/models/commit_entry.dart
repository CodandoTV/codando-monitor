class CommitEntry {
  const CommitEntry({
    required this.sha,
    required this.repo,
    required this.headline,
    required this.author,
    required this.date,
    required this.htmlUrl,
  });

  factory CommitEntry.fromJson(Map<String, dynamic> json) {
    final commit = json['commit'] as Map<String, dynamic>?;
    final message = commit?['message'] as String?;
    final committer = commit?['committer'] as Map<String, dynamic>?;
    final commitAuthor = commit?['author'] as Map<String, dynamic>?;
    final authorMap = json['author'] is Map<String, dynamic> ? json['author'] as Map<String, dynamic> : null;
    final repository = json['repository'] as Map<String, dynamic>?;

    return CommitEntry(
      sha: json['sha'] as String? ?? '',
      repo: json['repo'] as String? ?? repository?['full_name'] as String? ?? '',
      headline: json['headline'] as String? ?? (message != null ? message.split('\n').first.trim() : ''),
      author: json['author'] is String
          ? json['author'] as String
          : (authorMap?['login'] as String? ?? commitAuthor?['name'] as String? ?? ''),
      date: json['date'] as String? ?? committer?['date'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? '',
    );
  }

  final String sha;
  final String repo;
  final String headline;
  final String author;
  final String date;
  final String htmlUrl;

  Map<String, dynamic> toJson() => {
    'sha': sha,
    'repo': repo,
    'headline': headline,
    'author': author,
    'date': date,
    'htmlUrl': htmlUrl,
  };
}
