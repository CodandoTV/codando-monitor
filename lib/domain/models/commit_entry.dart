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
    return CommitEntry(
      sha: json['sha'] as String? ?? '',
      repo: json['repo'] as String? ?? '',
      headline: json['headline'] as String? ?? '',
      author: json['author'] as String? ?? '',
      date: json['date'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? '',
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
