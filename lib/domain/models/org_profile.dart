class OrgProfile {
  const OrgProfile({
    required this.login,
    required this.name,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.publicRepos,
  });

  factory OrgProfile.fromJson(Map<String, dynamic> json) {
    return OrgProfile(
      login: json['login'] as String? ?? 'CodandoTV',
      name: json['name'] as String? ?? 'CodandoTV',
      avatarUrl: json['avatarUrl'] as String? ?? '',
      htmlUrl: json['htmlUrl'] as String? ?? 'https://github.com/CodandoTV',
      publicRepos: json['publicRepos'] as int? ?? 0,
    );
  }

  final String login;
  final String name;
  final String avatarUrl;
  final String htmlUrl;
  final int publicRepos;

  Map<String, dynamic> toJson() => {
    'login': login,
    'name': name,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'publicRepos': publicRepos,
  };
}
