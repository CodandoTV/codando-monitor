class IssueRepoCount {
  const IssueRepoCount({required this.repo, required this.count});

  factory IssueRepoCount.fromJson(Map<String, dynamic> json) {
    return IssueRepoCount(
      repo: json['repo'] as String? ?? '',
      count: json['count'] as int? ?? 0,
    );
  }

  final String repo;
  final int count;

  Map<String, dynamic> toJson() => {'repo': repo, 'count': count};
}
