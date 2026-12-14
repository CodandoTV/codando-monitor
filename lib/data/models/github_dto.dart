/// Raw GitHub API response wrapper with parsed JSON body and optional `Link` header.
class GitHubApiResponse {
  const GitHubApiResponse({
    required this.statusCode,
    required this.body,
    this.linkHeader,
  });

  final int statusCode;
  final Object? body;
  final String? linkHeader;
}

/// Abstracted HTTP GET JSON fetcher for clean unit testing without network calls.
typedef GitHubJsonFetcher =
    Future<GitHubApiResponse> Function(
      Uri uri,
      Map<String, String> headers,
    );

/// Raw repository data fetched from `/orgs/{org}/repos`.
class GitHubRepoDto {
  const GitHubRepoDto({
    required this.name,
    required this.fullName,
    required this.htmlUrl,
    required this.stargazersCount,
    required this.openIssuesCount,
    required this.language,
    required this.archived,
    required this.fork,
    required this.description,
  });

  factory GitHubRepoDto.fromJson(Map<String, dynamic> json) {
    return GitHubRepoDto(
      name: json['name'] as String? ?? '',
      fullName: json['full_name'] as String? ?? '',
      htmlUrl: json['html_url'] as String? ?? '',
      stargazersCount: json['stargazers_count'] as int? ?? 0,
      openIssuesCount: json['open_issues_count'] as int? ?? 0,
      language: json['language'] as String?,
      archived: json['archived'] as bool? ?? false,
      fork: json['fork'] as bool? ?? false,
      description: json['description'] as String? ?? '',
    );
  }

  final String name;
  final String fullName;
  final String htmlUrl;
  final int stargazersCount;
  final int openIssuesCount;
  final String? language;
  final bool archived;
  final bool fork;
  final String description;
}
