class ReleaseEntry {
  const ReleaseEntry({
    required this.id,
    required this.repo,
    required this.tagName,
    required this.name,
    required this.body,
    required this.htmlUrl,
    required this.publishedAt,
    required this.prerelease,
  });

  factory ReleaseEntry.fromJson(Map<String, dynamic> json, {String? repo}) {
    return ReleaseEntry(
      id: json['id'] as int? ?? 0,
      repo: repo ?? json['repo'] as String? ?? '',
      tagName: json['tagName'] as String? ?? json['tag_name'] as String? ?? '',
      name: json['name'] as String? ?? '',
      body: json['body'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? '',
      publishedAt:
          json['publishedAt'] as String? ?? json['published_at'] as String? ?? json['created_at'] as String? ?? '',
      prerelease: json['prerelease'] as bool? ?? false,
    );
  }

  final int id;
  final String repo;
  final String tagName;
  final String name;
  final String body;
  final String htmlUrl;
  final String publishedAt;
  final bool prerelease;

  Map<String, dynamic> toJson() => {
    'id': id,
    'repo': repo,
    'tagName': tagName,
    'name': name,
    'body': body,
    'htmlUrl': htmlUrl,
    'publishedAt': publishedAt,
    'prerelease': prerelease,
  };
}
