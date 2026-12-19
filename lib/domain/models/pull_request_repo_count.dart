class PullRequestRepoCount {
  const PullRequestRepoCount({required this.repo, required this.count});

  factory PullRequestRepoCount.fromJson(Map<String, dynamic> json) {
    return PullRequestRepoCount(
      repo: json['repo'] as String? ?? '',
      count: json['count'] as int? ?? 0,
    );
  }

  final String repo;
  final int count;

  Map<String, dynamic> toJson() => {'repo': repo, 'count': count};
}
